/** 새 법규 DB의 규칙에서 검토 종류마다 함께 쓰는 출처 정보를 꺼낸다. */
import type {
  RegulationRuleVerificationStatus,
  ReviewAuthorityLevel,
} from '@archi/types'
import {NATIONAL_JURISDICTION} from '@/rule/regulation-limits/utils/rules'
import type {RuleSetStatus} from '@/rule/entities/rule-set.entity'
import type {RuleCondition} from '@/rule/entities/rule.entity'
import type {CurrentRule} from '@/rule/rule-query.service'
import {regionName} from './region-name'

const STATUSES: Record<RuleSetStatus, RegulationRuleVerificationStatus> = {
  초안: '초안',
  미수집: '초안',
  확인: '원문대조',
  폐기: '폐기',
}

const SIDO_CODE_LENGTH = 2

/**
 * 법정동명에서 규칙의 지역코드에 해당하는 지자체 이름.
 * 시도 코드면 첫 낱말('서울특별시'), 시군 코드면 두 낱말('경기도 수원시')이다.
 */
export const jurisdictionOf = (regionCode: string, address: string): string => {
  if (regionCode === '') return NATIONAL_JURISDICTION
  const wordCount = regionCode.length === SIDO_CODE_LENGTH ? 1 : 2
  return address.split(/\s+/).slice(0, wordCount).join(' ')
}

/** 규칙의 위치를 조·항·호로 적는다. itemKey의 '건폐율 제1항제4호' 같은 항목 이름은 뗀다. */
export const toSourceArticle = (path: string, itemKey: string): string => {
  const place = itemKey
    .replace(/^(건폐율|용적률)\s*/, '')
    .replace(/#\d+$/, '')
    .replace(/\s*본문$/, '')
  if (place === '') return path
  // 조례가 시행령의 별표를 따르게 했으면 그렇게 정한 조와 별표를 함께 적는다
  if (/^영 별표/.test(place) && /^제\d+조/.test(path))
    return `${path}, ${place}`
  // 묶음 별표처럼 조문의 자리와 규칙이 적은 번호가 다르면 규칙이 적은 위치를 그대로 쓴다
  if (/^(영 )?별표/.test(place)) return place
  return path.startsWith('별표') ? `${path} ${place}` : `${path}${place}`
}

/** 조건 가운데 항목과 비교 방법이 같은 것의 값. 없으면 null */
export const conditionValue = <T>(
  conditions: readonly RuleCondition[],
  field: string,
  op?: string,
): T | null => {
  const found = conditions.find(
    (condition) =>
      'field' in condition &&
      condition.field === field &&
      (op === undefined || condition.op === op),
  )
  return found && 'value' in found ? (found.value as T) : null
}

export interface RuleSource {
  authorityLevel: ReviewAuthorityLevel
  /** 조례를 정한 지자체. 법률·시행령은 '전국' */
  jurisdiction: string
  sourceTitle: string
  sourceUrl: string
  effectiveFrom: string
  /** 기준일에 시행 중인 버전만 읽으므로 끝나는 날이 없다 */
  effectiveTo: null
  verificationStatus: RegulationRuleVerificationStatus
}

const authorityLevelOf = (current: CurrentRule): ReviewAuthorityLevel => {
  const {regionCode, sourceTitle} = current
  if (regionCode !== '') return '조례'
  return sourceTitle.endsWith('시행령') ? '시행령' : '법률'
}

/** address는 대지의 법정동명이다. 규칙 목록처럼 대지가 없으면 null을 주고 조례 이름에서 지자체를 읽는다. */
export const toRuleSource = (
  current: CurrentRule,
  address: string | null,
): RuleSource => {
  const {regionCode, status, sourceTitle, sourceUrl, effectiveFrom} = current
  return {
    authorityLevel: authorityLevelOf(current),
    jurisdiction: address
      ? jurisdictionOf(regionCode, address)
      : regionName(regionCode, sourceTitle),
    sourceTitle,
    sourceUrl,
    effectiveFrom,
    effectiveTo: null,
    verificationStatus:
      current.reviewStatus &&
      (current.reviewStatus !== '확인' ||
        current.revision.result !== '변경없음')
        ? '초안'
        : STATUSES[status],
  }
}
