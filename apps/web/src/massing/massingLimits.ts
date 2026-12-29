/** 시뮬레이션에 들어가기 전에 확인하는 상한. 찾은 값과 근거를 모으고, 고르는 일은 사용자에게 맡긴다. */
import type {
  HeightRegulationClause,
  RegulationLimitBasis,
  RegulationLimitMetric,
  RegulationLimitRuleRow,
  RegulationLimits,
} from '@archi/types'
import {uniq, uniqBy} from 'lodash'
import {formatArticle} from '@/regulation-limits/lawLink'
import {
  type ReviewRow,
  toReviewRows,
} from '@/regulation-limits/regulationReview'
import type {MassingLimits} from './dials'

/** 프로그램이 찾은 상한 하나 */
export interface FoundLimit {
  value: number
  /** 예: '김천시 도시계획 조례 제59조 제6호' */
  source: string
  /** 대지 전체의 상한으로 확정된 값인지. 아니면 참고값이다 */
  isConfirmed: boolean
}

export interface FoundOption extends FoundLimit {
  /** 이 상한을 쓰는 조건(예: '서울도심') */
  condition: string
}

/** 용도지역 하나에서 찾은 지표별 상한 */
export interface FoundMetric {
  /** 하나로 정해진 값. 조건에 따라 갈리면 null */
  limit: FoundLimit | null
  /** 조건별 값. 사용자가 조건을 고른 뒤에 쓴다 */
  options: FoundOption[]
  /** 확정되지 않은 이유 */
  reasons: string[]
}

export interface FoundZone {
  zone: string
  metrics: Record<RegulationLimitMetric, FoundMetric>
}

const EMPTY: FoundMetric = {limit: null, options: [], reasons: []}

const sourceName = ({
  sourceTitle,
  sourceArticle,
}: Pick<RegulationLimitBasis, 'sourceTitle' | 'sourceArticle'>): string =>
  `${sourceTitle} ${formatArticle(sourceArticle)}`

const toFoundMetric = (row: ReviewRow): FoundMetric => {
  const {limitPercent, candidates, decree, ordinance, isReferenceOnly} = row
  const [basis] = [...ordinance, ...decree]
  const reasons = uniq(row.reasons)
  if (candidates.length > 0) {
    return {
      limit: null,
      options: candidates.map((candidate) => ({
        condition: candidate.condition,
        value: Number(candidate.limitPercent),
        source: [basis?.sourceTitle, formatArticle(candidate.sourceArticle)]
          .filter(Boolean)
          .join(' '),
        isConfirmed: false,
      })),
      reasons,
    }
  }
  if (limitPercent !== null) {
    return {
      limit: {
        value: Number(limitPercent),
        source: basis ? sourceName(basis) : '용도지역별 참고값',
        isConfirmed: !isReferenceOnly,
      },
      options: [],
      reasons: [
        ...(ordinance.length === 0
          ? ['관할 조례의 상한을 찾지 못해 조례 확인이 필요합니다.']
          : []),
        ...reasons,
      ],
    }
  }
  // 조례와 시행령의 수치가 충돌하면 시행령 상한을 참고로 쓴다.
  const [fallback] = decree
  return fallback
    ? {
        limit: {
          value: Number(fallback.maxPercent),
          source: sourceName(fallback),
          isConfirmed: false,
        },
        options: [],
        reasons,
      }
    : {...EMPTY, reasons}
}

/** 대지에 걸친 용도지역마다 찾은 상한. 걸친 땅을 평균 내거나 하나를 골라 주지 않는다. */
export const foundZones = (limits: RegulationLimits): FoundZone[] => {
  const rows = toReviewRows(limits)
  return uniq(rows.map(({zoningDistrictName}) => zoningDistrictName)).map(
    (zone) => {
      const metricOf = (metric: RegulationLimitMetric) => {
        const row = rows.find(
          (item) => item.metric === metric && item.zoningDistrictName === zone,
        )
        return row ? toFoundMetric(row) : EMPTY
      }
      return {
        zone,
        metrics: {건폐율: metricOf('건폐율'), 용적률: metricOf('용적률')},
      }
    },
  )
}

/** 용도지역을 읽지 못했을 때 고를 수 있는 시행령의 용도지역별 상한 */
export const decreeZones = (
  rules: RegulationLimitRuleRow[],
  referenceDate: string,
): FoundZone[] => {
  const usable = rules.filter(
    ({
      authorityLevel,
      conditionNote,
      effectiveFrom,
      effectiveTo,
      verificationStatus,
    }) =>
      authorityLevel === '시행령' &&
      conditionNote === null &&
      verificationStatus !== '폐기' &&
      effectiveFrom <= referenceDate &&
      (effectiveTo === null || referenceDate <= effectiveTo),
  )
  return uniq(usable.map(({zoningDistrict}) => zoningDistrict)).map((zone) => {
    const metricOf = (metric: RegulationLimitMetric): FoundMetric => {
      const rule = usable.find(
        (item) => item.metric === metric && item.zoningDistrict === zone,
      )
      return rule
        ? {
            limit: {
              value: Number(rule.maxPercent),
              source: sourceName(rule),
              isConfirmed: false,
            },
            options: [],
            reasons: [
              '용도지역을 직접 고른 시행령 상한입니다. 관할 조례를 확인하세요.',
            ],
          }
        : EMPTY
    }
    return {
      zone,
      metrics: {건폐율: metricOf('건폐율'), 용적률: metricOf('용적률')},
    }
  })
}

/** 조례에서 찾은 층수나 높이 상한 하나 */
export interface FoundHeight {
  id: string
  value: number
  source: string
  /** 이 대지에 맞는다고 본 이유와 적용 조건 */
  note: string
  isConditional: boolean
  /** 조문이 걸리는 대지의 용도지역. 용도지역으로 가리지 않는 조문이면 빈 배열 */
  zones: string[]
}

/** api가 matchedBy에 적는 용도지역의 머리말 */
const ZONE_PREFIX = '대지의 용도지역: '

/** 층수·높이 상한이 있는 조문을 모두 보여 준다. 가장 낮은 값을 대신 고르지 않는다. */
export const foundHeights = (
  clauses: HeightRegulationClause[],
  key: 'maxFloors' | 'maxHeightM',
): FoundHeight[] =>
  uniqBy(
    clauses.flatMap((clause) => {
      const {id, title, article, kind, matchedBy, verificationStatus} = clause
      const value = Number(clause[key])
      if (!(value > 0) || (kind !== '한도' && kind !== '조건부한도')) return []
      const isConditional = kind === '조건부한도'
      return [
        {
          id,
          value,
          source: `${title} ${formatArticle(article)}`,
          note: [
            ...matchedBy,
            isConditional ? '조문의 조건에 맞을 때만 적용' : null,
            verificationStatus === '초안' ? '원문 대조 전' : null,
          ]
            .filter((text) => text !== null)
            .join(' · '),
          isConditional,
          zones: matchedBy
            .filter((text) => text.startsWith(ZONE_PREFIX))
            .flatMap((text) => text.slice(ZONE_PREFIX.length).split(', ')),
        },
      ]
    }),
    ({value, source}) => `${value} ${source}`,
  )

/** 조건 없이 걸리는 기준이 하나뿐일 때만 미리 채운다. 걸친 땅에서 다른 용도지역의 기준은 채우지 않는다. */
export const defaultHeight = (
  found: FoundHeight[],
  zone: string | null,
): FoundHeight | null => {
  const [only] = found
  if (!only || found.length > 1 || only.isConditional) return null
  const {zones} = only
  return zones.length === 0 || (zone !== null && zones.includes(zone))
    ? only
    : null
}

export const EVIDENCE_KINDS = [
  '조례',
  '지구단위계획',
  '가로구역별 높이',
  '고도지구',
  '기타',
] as const

export type EvidenceKind = (typeof EVIDENCE_KINDS)[number]

/** 직접 입력한 값을 확인한 문서. 계산에는 쓰지 않는다. */
export interface Evidence {
  kind: EvidenceKind | null
  memo: string
}

export const NO_EVIDENCE: Evidence = {kind: null, memo: ''}

/** 확정: 대지 전체의 상한, 참고: 찾았지만 확정하지 못한 값, 직접입력: 사용자가 넣은 값 */
export type LimitOrigin = '확정' | '참고' | '직접입력'

export interface ConfirmedLimit {
  value: number
  origin: LimitOrigin
  /** 조례 이름과 조문, 또는 사용자가 적은 근거 */
  source: string
}

/** 상한 확인 창에서 정한 값 */
export interface ConfirmedLimits {
  zone: string | null
  buildingUse: string
  siteArea: number
  /** 토지대장 면적을 그대로 써서 법정 대지면적을 확인하지 않은 값인지 */
  isRegisterArea: boolean
  coverage: ConfirmedLimit
  far: ConfirmedLimit
  floors: ConfirmedLimit | null
  height: ConfirmedLimit | null
  referenceDate: string
}

export const evidenceText = ({kind, memo}: Evidence): string =>
  [kind, memo.trim()].filter(Boolean).join(' · ') || '근거 미입력'

/** 찾은 값을 그대로 쓰면 그 근거를, 고쳐 쓰면 사용자가 적은 근거를 남긴다. */
export const confirmLimit = (
  value: number,
  found: FoundLimit | null,
  evidence: Evidence,
): ConfirmedLimit =>
  found && found.value === value
    ? {
        value,
        origin: found.isConfirmed ? '확정' : '참고',
        source: found.source,
      }
    : {value, origin: '직접입력', source: evidenceText(evidence)}

export const originText: Record<LimitOrigin, string> = {
  확정: '확정 상한',
  참고: '참고 상한, 확인 필요',
  직접입력: '사용자 입력 상한',
}

export const toMassingLimits = ({
  coverage,
  far,
  floors,
  height,
}: ConfirmedLimits): MassingLimits => ({
  coverage: coverage.value,
  far: far.value,
  floors: floors?.value ?? null,
  height: height?.value ?? null,
})
