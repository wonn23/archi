/** 공개공지 규칙을 화면에 보일 문장으로 바꾼다. */
import type {ReviewSource} from '@archi/types'
import type {
  OpenSpaceBand,
  OpenSpaceInstallation,
  OpenSpaceLandscaping,
  OpenSpaceRatio,
  OpenSpaceRelaxation,
  OpenSpaceRuleData,
} from './rules'

/** 10진 문자열에 천 단위 쉼표를 붙인다. 자릿수는 바꾸지 않는다. */
export const withCommas = (value: string): string => {
  const [integer = '', fraction] = value.split('.')
  const grouped = integer.replace(/\B(?=(\d{3})+$)/g, ',')
  return fraction === undefined ? grouped : `${grouped}.${fraction}`
}

export const sqm = (value: string): string => `${withCommas(value)}㎡`

const describeTargets = ({targets, areaBase}: OpenSpaceRuleData): string[] => {
  const base = areaBase === '연면적합계' ? '연면적 합계' : '바닥면적 합계'
  return targets.flatMap(({uses, minFloorAreaSqm, note, condition}) => {
    const names = condition ? [condition.label] : uses
    const size =
      minFloorAreaSqm === '0' ? '' : `(${base} ${sqm(minFloorAreaSqm)} 이상)`
    return [
      `대상: ${names.join(', ')}${size}`,
      ...(note === null ? [] : [note]),
    ]
  })
}

const describeBand = (
  {fromSqm}: OpenSpaceBand,
  until: string | undefined,
): string =>
  [
    fromSqm === '0' ? null : `${sqm(fromSqm)} 이상`,
    until === undefined ? null : `${sqm(until)} 미만`,
  ]
    .filter((text) => text !== null)
    .join(' ')

const describeRatio = (ratio: OpenSpaceRatio | null): string[] => {
  if (ratio === null) return []
  switch (ratio.kind) {
    case '단일':
      return [`면적: 대지면적의 ${ratio.percent}% 이상`]
    case '면적구간':
      return ratio.bands.map((band, index) => {
        const until = ratio.bands[index + 1]?.fromSqm ?? ratio.untilSqm
        return `면적(${describeBand(band, until)}): 대지면적의 ${band.percent}% 이상`
      })
    case '용도별':
      return [
        `면적: 대지면적의 ${ratio.items.map(({use, percent}) => `${use} ${percent}%`).join(', ')} 이상`,
      ]
    case '용도별면적구간':
      return ratio.items.map(({uses, bands}) => {
        const ranges = bands.map((band, index) => {
          const range = describeBand(band, bands[index + 1]?.fromSqm)
          return `${range} ${band.percent}%`
        })
        return `면적(${uses.join(', ')}): 대지면적의 ${ranges.join(', ')} 이상`
      })
  }
}

export const describeInstallation = (
  installation: OpenSpaceInstallation | null,
): string[] => {
  if (installation === null) return []
  const {maxPlaces, minPlaceAreaSqm, minWidthM, minPilotiHeightM} = installation
  return [
    maxPlaces === null ? null : `${maxPlaces}개소 이내로 설치`,
    minPlaceAreaSqm === null ? null : `1개소 면적 ${sqm(minPlaceAreaSqm)} 이상`,
    minWidthM === null ? null : `최소 폭 ${minWidthM}m 이상`,
    minPilotiHeightM === null
      ? null
      : `필로티 구조는 유효높이 ${minPilotiHeightM}m 이상`,
  ].filter((line) => line !== null)
}

const FORMULAS: Record<OpenSpaceRelaxation['kind'], string | null> = {
  설치면적비율: '[1 + 공개공지 면적 ÷ 대지면적] × 기준값',
  초과면적비율: '[1 + (공개공지 설치 면적 − 의무 면적) ÷ 대지면적] × 기준값',
  상한만: null,
  원문만: '산식은 조문 원문 확인',
}

/** 완화된 값은 계산하지 않고 산식과 상한만 적는다. */
export const describeRelaxation = (
  relaxation: OpenSpaceRelaxation | null,
): string | null => {
  if (relaxation === null) return null
  const {kind, metrics, maxMultiplier} = relaxation
  const terms = [
    FORMULAS[kind],
    maxMultiplier === null ? null : `기준값의 ${maxMultiplier}배 이하`,
  ].filter((term) => term !== null)
  return `${metrics.join('·')} 완화: ${terms.join(', ')}`
}

const LANDSCAPING: Record<OpenSpaceLandscaping, string | null> = {
  가능: '조경면적을 공개공지등의 면적으로 할 수 있음',
  불가: '조경면적은 공개공지등의 면적에 넣지 않음',
  조건부: '조경면적은 조건에 따라 공개공지등의 면적에 넣을 수 있음',
  규정없음: null,
}

/** 조경면적 산입 안내. 조례에 규정이 없으면 시행령을 따른다. */
export const describeLandscaping = (included: OpenSpaceLandscaping): string =>
  LANDSCAPING[included] ??
  '조례에 조경면적 산입 규정이 없습니다. 시행령은 조경면적을 공개공지등의 면적으로 할 수 있다고 정합니다(제27조의2제2항).'

export const toSource = (rule: OpenSpaceRuleData): ReviewSource => {
  const {ratio, installation, relaxation, landscapingIncluded, notes} = rule
  return {
    authorityLevel: rule.authorityLevel,
    sourceTitle: rule.sourceTitle,
    sourceArticle: rule.sourceArticle,
    sourceUrl: rule.sourceUrl,
    effectiveFrom: rule.effectiveFrom,
    summary: [
      ...describeTargets(rule),
      ...describeRatio(ratio),
      ...describeInstallation(installation),
      LANDSCAPING[landscapingIncluded],
      describeRelaxation(relaxation),
      ...notes,
    ].filter((line) => line !== null),
    sourceText: rule.sourceText,
    verificationStatus: rule.verificationStatus,
  }
}
