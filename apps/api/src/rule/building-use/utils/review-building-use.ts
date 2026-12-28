/** 용도지역별 판정을 검토 항목으로 정리한다. */
import type {
  ReviewApplicability,
  ReviewItem,
  ReviewJudgmentCase,
  ReviewSource,
} from '@archi/types'
import {uniq} from 'lodash'
import {sqm} from '@/common/review/format-area'
import type {SiteZone} from '@/common/review/site-zones'
import {CHECKED_CLASS_HASHES} from '@/rule/building-use/constants/use-class-hashes'
import {
  findUseName,
  type UseNameOption,
} from '@/rule/building-use/constants/use-names'
import {classOf, partsOf, USE_PARTS} from '@/rule/building-use/constants/use-parts'
import {toContentHash} from '@/law/utils/content-hash'
import {normalizeText, splitUseClasses, type UseClass} from './annex'
import type {UseOutcome, UseVerdict} from './judge-use'
import {judgeZone, type UseInputs, type ZoneJudgment} from './judge-zone'
import type {Overlay} from './overlays'
import {readAnnex, type ReadAnnex} from './read-annex'
import type {ZoneAnnexRef} from './zone-annexes'

/** 기준일에 시행 중인 시행령의 글 */
export interface DecreeText {
  title: string
  effectiveFrom: string
  sourceUrl: string
}

export interface ZoneAnnex extends ZoneAnnexRef {
  text: string
}

export interface OrdinanceAnnex {
  zone: string
  jurisdiction: string
  title: string
  article: string
  annexTitle: string
  effectiveFrom: string
  sourceUrl: string
  text: string
}

export interface BuildingUseInput extends UseInputs {
  buildingUse: string
  zones: SiteZone[]
  unknownZones: string[]
  overlays: Overlay[]
  overlayNotices: string[]
  referenceDate: string
  /** 국토계획법 시행령. 기준일의 본문이 없으면 null */
  planning: (DecreeText & {annexes: ZoneAnnex[]}) | null
  /** 건축법 시행령 별표 1. 기준일의 본문이 없으면 null */
  building: (DecreeText & {text: string}) | null
  ordinances: OrdinanceAnnex[]
}

interface ZoneResult {
  zone: SiteZone
  applicability: ReviewApplicability
  /** 접힌 상태에서 보일 짧은 결과 */
  summary: string
  conclusions: string[]
  reasons: string[]
  /** 한 용도지역 안에서 갈리는 경우 */
  cases: ReviewJudgmentCase[]
  annex: ZoneAnnex | null
  /** 근거가 된 목. 판정하지 못했으면 null */
  positions: string[] | null
  needsOrdinance: boolean
}

const STATUS: Record<UseVerdict, ReviewApplicability> = {
  적합: '적합',
  부적합: '부적합',
  조례: '확인필요',
  재확인: '확인필요',
}

const POSSIBLE: Record<UseVerdict, string> = {
  적합: '적합',
  부적합: '부적합',
  조례: '조례 확인',
  재확인: '재확인',
}

const EMPTY = {
  conclusions: [],
  reasons: [],
  cases: [],
  annex: null,
  positions: null,
  needsOrdinance: false,
}

/** 이 이름이 속할 수 있는 별표 1의 호가 해석을 확인한 글과 다르면 그 호들 */
const changedClasses = (
  options: UseNameOption[],
  classes: UseClass[],
): string[] => {
  const numbers = uniq(
    options.flatMap(({codes}) => codes.flatMap(partsOf).map(classOf)),
  )
  // 면적을 세는 방법은 비고가 정한다.
  return [...numbers, '비고'].filter((number) => {
    const found = classes.find((item) => item.number === number)
    const hash = found && toContentHash(normalizeText(found.text))
    return !hash || !CHECKED_CLASS_HASHES[number]?.includes(hash)
  })
}

const zoneLabel = ({name, areaSqm}: SiteZone): string =>
  areaSqm === null ? name : `${name}(약 ${sqm(areaSqm)})`

const describe = (outcome: UseOutcome, annex: ZoneAnnex): string => {
  const {verdict, conditions, positions} = outcome
  const {annexPath, isAllowList} = annex
  const place = `${annexPath}${positions.length > 0 ? ` ${positions.join('·')}` : ''}`
  if (verdict === '재확인') {
    return `${place}의 글이 바뀌어 저장된 해석을 쓸 수 없습니다. 원문을 확인하세요.`
  }
  if (verdict === '조례') {
    const condition =
      conditions.length > 0
        ? ` 시행령이 정한 조건: ${conditions.join(' 또는 ')}.`
        : ''
    if (positions.length === 0) {
      return `${annexPath}에 없지만 2012년 1월 20일 뒤에 생긴 용도여서 조례가 따로 정할 수 있습니다(영 제71조제3항).`
    }
    return isAllowList
      ? `${place}에 따라 관할 조례가 허용한 경우에만 건축할 수 있습니다.${condition}`
      : `${place}에 따라 관할 조례가 금지하면 건축할 수 없습니다.${condition}`
  }
  if (verdict === '적합') {
    return isAllowList
      ? `${place}의 건축할 수 있는 건축물입니다.`
      : `${annexPath}의 건축할 수 없는 건축물에 들지 않습니다.`
  }
  return isAllowList
    ? `${annexPath}의 건축할 수 있는 건축물에 들지 않습니다.`
    : `${place}의 건축할 수 없는 건축물입니다.`
}

const toCases = (
  groups: NonNullable<ZoneJudgment['groups']>,
  annex: ZoneAnnex,
): ReviewJudgmentCase[] =>
  groups.flatMap(({parts, outcome}) => {
    const {exceptions, positions} = outcome
    const names =
      groups.length > 1 ? parts.map((part) => USE_PARTS[part]).join(', ') : null
    const label = (text: string | null) =>
      [names, text].filter((item) => item !== null).join(' — ')
    return [
      ...exceptions.map(({when, verdict}) => ({
        label: label(when),
        applicability: STATUS[verdict],
        result: describe(
          {verdict, exceptions: [], conditions: [], positions},
          annex,
        ),
      })),
      {
        label: label(exceptions.length > 0 ? '그 밖의 경우' : null),
        applicability: STATUS[outcome.verdict],
        result: describe(outcome, annex),
      },
    ]
  })

const reviewZone = (
  zone: SiteZone,
  annex: ZoneAnnex | undefined,
  classes: UseClass[],
  options: UseNameOption[],
  input: BuildingUseInput,
): ZoneResult => {
  const {buildingUse} = input
  if (!annex) {
    return {
      ...EMPTY,
      zone,
      applicability: '확인필요',
      summary: '별표 확인 필요',
      reasons: [
        `기준일의 시행령 제71조제1항에서 ${zone.name}의 별표를 찾지 못했습니다.`,
      ],
    }
  }
  const {annexPath, isAllowList, text} = annex
  const read = readAnnex(text, isAllowList, classes)
  const {groups, missing, possible, isUnclassified} = judgeZone(
    read,
    options,
    input,
  )
  const base = {...EMPTY, zone, annex}
  if (groups === null) {
    return {
      ...base,
      applicability: '확인필요',
      summary: `${missing.join('·')} 입력 필요`,
      reasons: [
        `${zone.name}: ${missing.join(', ')}에 따라 결과가 달라집니다(${possible.map((verdict) => POSSIBLE[verdict]).join(' 또는 ')}). 건축 계획에 입력하세요.`,
      ],
    }
  }
  if (isUnclassified) {
    return {
      ...base,
      applicability: '확인필요',
      summary: '용도 분류 확인 필요',
      reasons: [
        `'${buildingUse}'은(는) 입력한 면적에서 건축법 시행령 별표 1의 어느 호인지 정해져 있지 않습니다.`,
      ],
    }
  }
  const positions = uniq(groups.flatMap(({outcome}) => outcome.positions))
  const verdicts = groups.map(({outcome}) => outcome.verdict)
  const needsOrdinance = verdicts.includes('조례')
  const cases = toCases(groups, annex)
  const statuses = uniq(cases.map(({applicability}) => applicability))
  const notes = floorNotes(read)
  if (statuses.length > 1) {
    return {
      ...base,
      applicability: '직접판단',
      summary: `${annexPath} 조건 확인`,
      conclusions: notes,
      cases,
      positions,
      needsOrdinance,
    }
  }
  const applicability = statuses[0]!
  const texts = uniq(groups.map(({outcome}) => describe(outcome, annex)))
  const isChanged = verdicts.includes('재확인')
  return {
    ...base,
    applicability,
    summary: isChanged
      ? `${annexPath} 개정, 재확인 필요`
      : needsOrdinance
        ? `${annexPath} · 관할 조례로 정함`
        : [annexPath, ...(positions.length === 1 ? positions : [])].join(' '),
    conclusions: applicability === '확인필요' ? [] : [...texts, ...notes],
    reasons: applicability === '확인필요' ? texts : [],
    positions,
    needsOrdinance,
  }
}

/** 조례가 낮출 수 있는 층수 안내. 용도는 적합해도 층수는 조례를 봐야 한다. */
const floorNotes = ({headers, isAllowList, items}: ReadAnnex): string[] => {
  const hasMaximum =
    headers.some(({maxFloors}) => maxFloors !== undefined) ||
    (!isAllowList &&
      items.some(({parts}) => parts.some(({floorsFrom}) => floorsFrom)))
  if (hasMaximum) {
    return [
      '4층 이하의 건축물만 건축할 수 있고, 조례가 이보다 낮은 층수를 정했으면 그 층수를 따릅니다.',
    ]
  }
  return headers.some(({floorsByOrdinance}) => floorsByOrdinance)
    ? ['경관관리 등을 위해 조례가 층수를 제한했으면 그 층수를 따릅니다.']
    : []
}

const itemSummary = (
  annex: ZoneAnnex,
  positions: string[],
  classes: UseClass[],
) => {
  const {text, isAllowList} = annex
  const {items, unread} = readAnnex(text, isAllowList, classes)
  const lines = uniq(
    [...items, ...unread]
      .filter(({position}) => positions.includes(position))
      .map((item) => `${item.position}: ${item.text.replaceAll('\n', ' ')}`),
  )
  return lines.length > 0
    ? lines
    : [
        `건축할 수 ${isAllowList ? '있는' : '없는'} 건축물 목록에 이 용도가 없음`,
      ]
}

const toSources = (
  results: ZoneResult[],
  classes: UseClass[],
  input: BuildingUseInput,
): ReviewSource[] => {
  const {planning, building, ordinances, buildingUse} = input
  const common = {
    authorityLevel: '시행령',
    jurisdiction: '전국',
    verificationStatus: '원문대조',
  } as const
  const needed = results
    .filter(({needsOrdinance}) => needsOrdinance)
    .map(({zone}) => zone.name)
  return [
    ...results.flatMap(({annex, positions, zone}) =>
      annex && planning
        ? [
            {
              ...common,
              sourceTitle: planning.title,
              sourceArticle: annex.annexPath,
              sourceUrl: planning.sourceUrl,
              effectiveFrom: planning.effectiveFrom,
              summary: [
                `${zone.name}의 건축제한(${annex.article})`,
                ...(positions ? itemSummary(annex, positions, classes) : []),
              ],
              sourceText: annex.text,
            },
          ]
        : [],
    ),
    ...(building
      ? [
          {
            ...common,
            sourceTitle: building.title,
            sourceArticle: '별표 1',
            sourceUrl: building.sourceUrl,
            effectiveFrom: building.effectiveFrom,
            summary: [`용도별 건축물의 종류(${buildingUse})`],
            sourceText: building.text,
          },
        ]
      : []),
    ...ordinances
      .filter(({zone}) => needed.includes(zone))
      .map((item) => ({
        authorityLevel: '조례' as const,
        jurisdiction: item.jurisdiction,
        sourceTitle: item.title,
        sourceArticle: item.article,
        sourceUrl: item.sourceUrl,
        effectiveFrom: item.effectiveFrom,
        summary: [item.annexTitle],
        sourceText:
          // 별표가 파일로만 있으면 글이 비거나 제목만 들어 있다.
          normalizeText(item.text).includes('건축법시행령')
            ? item.text
            : '별표가 파일로만 제공됩니다. 법제처 원문에서 별표 파일을 확인하세요.',
        verificationStatus: '원문대조' as const,
      })),
  ]
}

const SCOPE_NOTICE =
  '용도지역의 건축제한(국토계획법 시행령 제71조)만 본 결과입니다. 교육환경보호구역처럼 다른 법률이 정한 제한은 아래 행위제한정보에서 함께 확인하세요.'

const ZONE_REFERENCE =
  '국토의 계획 및 이용에 관한 법률 제84조. 가장 작은 부분이 330㎡(도로변 띠 모양 상업지역은 660㎡) 이하이면 가장 넓은 면적이 속하는 용도지역의 건축제한을 적용하고(제1항), 녹지지역과 걸치면 각각의 규정을 적용합니다(제3항).'

export const reviewBuildingUse = (input: BuildingUseInput): ReviewItem => {
  const {
    buildingUse,
    zones,
    unknownZones,
    overlays,
    overlayNotices,
    planning,
    building,
    referenceDate,
  } = input
  const item: ReviewItem = {
    key: 'building-use',
    category: '용도와규모',
    title: '건물 용도',
    applicability: '확인필요',
    headline: null,
    conclusions: [],
    calculation: null,
    legalBasis: [],
    districtPlan: null,
    judgments: [],
    reasons: [],
    notices: [SCOPE_NOTICE, ...overlayNotices],
  }
  const undecided = (headline: string, reason: string): ReviewItem => ({
    ...item,
    headline,
    reasons: [reason],
  })
  if (!planning || !building) {
    return undecided(
      '법령 본문 확인 필요',
      `기준일(${referenceDate})에 시행 중인 ${planning ? '건축법 시행령' : '국토계획법 시행령'}의 본문이 저장돼 있지 않아 판정하지 못했습니다.`,
    )
  }
  if (zones.length === 0) {
    return undecided(
      '용도지역 확인 필요',
      unknownZones.length > 0
        ? `해석하지 못한 용도지역 표기(${unknownZones.join(', ')})가 있어 판정하지 못했습니다.`
        : '용도지역을 확인하지 못해 판정하지 못했습니다.',
    )
  }
  const options = findUseName(buildingUse)
  if (!options) {
    return undecided(
      '용도 분류 확인 필요',
      `'${buildingUse}'이(가) 건축법 시행령 별표 1의 어느 용도인지 정하지 못했습니다.`,
    )
  }
  const classes = splitUseClasses(building.text)
  const changed = changedClasses(options, classes)
  if (changed.length > 0) {
    const names = changed.map((number) =>
      number === '비고' ? number : `제${number.replace(/^(\d+)/, '$1호')}`,
    )
    return {
      ...undecided(
        '용도 분류 개정, 재확인 필요',
        `건축법 시행령 별표 1 ${names.join('·')}의 글이 바뀌어 '${buildingUse}'의 분류를 다시 확인해야 합니다.`,
      ),
      legalBasis: toSources([], classes, input),
    }
  }
  const results = zones.map((zone) =>
    reviewZone(
      zone,
      planning.annexes.find((annex) => annex.zone === zone.name),
      classes,
      options,
      input,
    ),
  )
  const [first] = results
  const isMixed = zones.length > 1
  const statuses = uniq(results.map(({applicability}) => applicability))
  const zoning: ReviewApplicability =
    statuses.length === 1
      ? statuses[0]!
      : statuses.includes('확인필요')
        ? '확인필요'
        : '직접판단'
  const zoningSummary = isMixed
    ? results
        .map(
          ({zone, applicability}) => `${zone.name} ${withSpace(applicability)}`,
        )
        .join(' · ')
    : first!.summary
  const prefix = (zone: SiteZone, text: string) =>
    isMixed && !text.startsWith(zone.name) ? `${zone.name}: ${text}` : text
  // 별표 대신 적용하거나 함께 적용하는 제한이 있으면 용도지역만으로 확정하지 않는다.
  const blockers = [
    ...overlays.map(({names, reason}) => `${names.join(', ')}: ${reason}`),
    ...(unknownZones.length > 0
      ? [`해석하지 못한 용도지역 표기(${unknownZones.join(', ')})가 있습니다.`]
      : []),
  ]
  const isBlocked = blockers.length > 0
  return {
    ...item,
    applicability: isBlocked ? '확인필요' : zoning,
    headline: isBlocked
      ? `용도지역 기준 ${statuses.length > 1 ? zoningSummary : withSpace(zoning)} · ${[...overlays.flatMap(({names}) => names), ...unknownZones].slice(0, 1).join('')} 확인`
      : zoningSummary,
    conclusions: results.flatMap(({zone, conclusions}) =>
      conclusions.map((text) => prefix(zone, text)),
    ),
    judgments: [
      ...(isMixed && statuses.length > 1
        ? [
            {
              question: '어느 용도지역 기준으로 볼지',
              cases: results.map(({zone, applicability, summary}) => ({
                label: zoneLabel(zone),
                applicability,
                result: summary,
              })),
              reference: ZONE_REFERENCE,
            },
          ]
        : []),
      ...results
        .filter(({cases}) => cases.length > 0)
        .map(({zone, cases, annex}) => ({
          question: `${zone.name}에서 어느 경우에 해당하는지`,
          cases,
          reference: annex ? `${planning.title} ${annex.annexPath}` : null,
        })),
    ],
    reasons: [
      ...blockers,
      ...results.flatMap(({zone, reasons}) =>
        reasons.map((text) => prefix(zone, text)),
      ),
    ],
    legalBasis: toSources(results, classes, input),
  }
}

/** 화면의 상태 이름과 같게 띄어 쓴다. */
const withSpace = (applicability: ReviewApplicability): string =>
  applicability.replace(/^(직접|확인)(판단|필요)$/, '$1 $2')
