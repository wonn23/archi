/** 결과가 갈리는 경계선을 '직접 판단할 것'으로 바꾼다. */
import type {ReviewJudgment, ReviewJudgmentCase} from '@archi/types'
import {isEqual} from 'lodash'
import {sqm} from '@/common/review/format-area'
import type {SiteZone} from '@/common/review/site-zones'
import {withTopic} from '@/common/utils/korean-particle'
import {
  decisionCases,
  decisionDimensions,
  type Decision,
  type Dimension,
  type Outcome,
} from './decide-distance'
import {BOUNDARY_NAMES, distancesText} from './describe-rule'
import type {SetbackBoundary, SetbackRuleData} from './rules'
import {COMMERCIAL_ZONES, zoneGroupNames} from './zone-groups'

const ZONE_REFERENCE =
  '건축법 제54조. 대지가 여러 지역에 걸치면 과반이 속하는 지역의 규정을 대지 전부에 적용하고(제1항), 녹지지역과 걸치면 각 지역의 규정을 적용합니다(제3항). 조례로 적용방법을 따로 정할 수 있습니다(제4항).'

const FLOORS_REFERENCE = '지상 층수를 입력하면 층수 조건을 가립니다.'

/** 별표의 제1호는 건축선, 제2호는 인접 대지경계선이다. */
const ITEM_NUMBERS: Record<SetbackBoundary, string> = {
  건축선: '제1호',
  인접대지경계선: '제2호',
}

export interface SplitDecision {
  boundary: SetbackBoundary
  decision: Decision
}

interface Draft {
  boundaries: SetbackBoundary[]
  question: string
  dimensions: Dimension[]
  cases: Array<ReviewJudgmentCase & {distance: string | null}>
}

const questionText = ({kind, label}: Dimension): string => {
  switch (kind) {
    case '용도지역':
      return '어느 용도지역 기준으로 볼지'
    case '세부용도':
      return `${label} 가운데 어느 용도인지`
    case '스프링클러':
      return '스프링클러 같은 자동식 소화설비를 설치하는지'
    case '도로접면':
      return `${label}에 접하는지`
    case '해석':
      return label
    default:
      return `${label}인지`
  }
}

const caseResult = (
  outcome: Outcome,
): Pick<Draft['cases'][number], 'applicability' | 'result' | 'distance'> => {
  const {distances, uses, isSprinkled} = outcome
  if (distances.some(({meters}) => meters === null)) {
    return {
      applicability: '확인필요',
      result: '조례가 거리를 직접 적지 않고 다른 법령을 따르게 했습니다.',
      distance: null,
    }
  }
  if (distances.length > 0) {
    const distance = distancesText(distances)
    return {
      applicability: '해당',
      result: `${distance} 띄웁니다.`,
      distance,
    }
  }
  return {
    applicability: '해당없음',
    result: isSprinkled
      ? `${zoneGroupNames(COMMERCIAL_ZONES).join('·')}의 ${withTopic(uses.at(-1)!)} 거리를 적용하지 않습니다.`
      : '조례가 띄어야 할 거리를 정하지 않았습니다.',
    distance: null,
  }
}

const toDraft = (
  {boundary, decision}: SplitDecision,
  zones: SiteZone[],
): Draft => {
  const dimensions = decisionDimensions(decision)
  const withArea = (label: string): string => {
    const areaSqm = zones.find(({name}) => name === label)?.areaSqm ?? null
    return areaSqm === null ? label : `${label}(약 ${sqm(areaSqm)})`
  }
  return {
    boundaries: [boundary],
    question: dimensions.map(questionText).join(', '),
    dimensions,
    cases: decisionCases(decision).map(({labels, outcome}) => ({
      label: labels
        .map((label) => label.split(', ').map(withArea).join(', '))
        .join(' · '),
      ...caseResult(outcome),
    })),
  }
}

/**
 * 두 경계선의 질문과 결과가 같으면 하나로 합친다.
 * 조례 문장의 해석은 한 번 정하면 두 경계선에 함께 걸리므로, 거리가 달라도 경우가 같으면 합쳐 적는다.
 */
const mergeDrafts = (drafts: Draft[]): Draft[] => {
  const [first, second] = drafts
  if (!first || !second || first.question !== second.question) return drafts
  const boundaries = [...first.boundaries, ...second.boundaries]
  if (isEqual(first.cases, second.cases)) return [{...first, boundaries}]
  const outline = ({cases}: Draft) =>
    cases.map(({label, applicability}) => [label, applicability])
  const isReading = first.dimensions.some(({kind}) => kind === '해석')
  if (!isReading || !isEqual(outline(first), outline(second))) return drafts
  return [
    {
      ...first,
      boundaries,
      cases: first.cases.map((item, index) => {
        const other = second.cases[index]!
        return item.distance && other.distance
          ? {
              ...item,
              result: `${drafts
                .map(
                  ({boundaries: [boundary]}, order) =>
                    `${BOUNDARY_NAMES[boundary!]} ${[item, other][order]!.distance}`,
                )
                .join(', ')} 띄웁니다.`,
            }
          : item
      }),
    },
  ]
}

const referenceText = (
  {boundaries, dimensions}: Draft,
  ordinance: SetbackRuleData,
  category: string,
): string => {
  const {sourceTitle, sourceArticle} = ordinance
  const table =
    /별표 ?\d+(의\d+)?(~\d+)?/.exec(sourceArticle)?.[0] ?? sourceArticle
  const items = boundaries.map((boundary) => ITEM_NUMBERS[boundary]).join(', ')
  const has = (kind: Dimension['kind']) =>
    dimensions.some((dimension) => dimension.kind === kind)
  const isZoneOnly = dimensions.every(({kind}) => kind === '용도지역')
  const place = `${sourceTitle} ${table} ${items}의 ${
    has('해석') ? '다중이 이용하는 건축물' : category
  }`
  const extras = [
    has('용도지역') ? ZONE_REFERENCE : null,
    has('층수') ? FLOORS_REFERENCE : null,
  ].filter((text) => text !== null)
  if (isZoneOnly) return ZONE_REFERENCE
  return extras.length > 0 ? `${place}. ${extras.join(' ')}` : place
}

export const toJudgments = (
  splits: SplitDecision[],
  zones: SiteZone[],
  ordinance: SetbackRuleData,
  /** 입력한 용도의 가장 넓은 분류 */
  category: string,
): ReviewJudgment[] =>
  mergeDrafts(splits.map((split) => toDraft(split, zones))).map((draft) => {
    const {boundaries, question, cases} = draft
    return {
      question: `${boundaries.map((boundary) => BOUNDARY_NAMES[boundary]).join(', ')}: ${question}`,
      cases: cases.map(({label, applicability, result}) => ({
        label,
        applicability,
        result,
      })),
      reference: referenceText(draft, ordinance, category),
    }
  })
