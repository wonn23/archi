import type {ReviewItem} from '@archi/types'
import {uniq} from 'lodash'
import type {CurrentRule} from '@/rule/rule-query.service'

type RuleState = Pick<
  CurrentRule,
  | 'status'
  | 'reviewStatus'
  | 'preview'
  | 'revision'
  | 'revisionPlace'
  | 'sourceTitle'
  | 'path'
  | 'effectiveFrom'
  | 'promulgationNo'
  | 'overtakenBasis'
>

const revisionReason = (rule: RuleState): string => {
  const {sourceTitle, path, revision, revisionPlace, overtakenBasis} = rule
  if (overtakenBasis) {
    const {effectiveFrom, promulgationNo} = rule
    const basis = `제${overtakenBasis.promulgationNo}호(${overtakenBasis.effectiveFrom} 시행)`
    return `${sourceTitle}: 이 규칙은 ${basis}의 ${path}로 만들었습니다. 먼저 공포되고 나중에 시행된 제${promulgationNo}호(${effectiveFrom} 시행)의 글에는 이 내용이 그대로 있지 않아, 어느 기준을 적용하는지 지자체에 확인해야 합니다.`
  }
  return `${revisionPlace}: 규칙을 만든 조문과 기준일에 시행 중인 조문이 다릅니다(${revision.result}). 원문을 확인해야 합니다.`
}

const PAST_NOTE = '아래는 규칙을 만들 때의 조문으로 계산한 참고값입니다.'

/** 근거 조문이 규칙을 만들 때 대조한 글과 달라졌다고 알리는 문장. 달라지지 않았으면 비어 있다 */
export const revisionReasons = (rules: readonly RuleState[]): string[] =>
  uniq(
    rules
      .filter(({revision}) => revision.result !== '변경없음')
      .map(revisionReason),
  )

/** 개별 검수를 켠 경우에만 초안을 참고값으로 제한한다. */
export const reviewReasons = (rules: readonly RuleState[]): string[] =>
  uniq(
    rules.flatMap(({reviewStatus, revisionPlace}) => {
      const isPending = reviewStatus && reviewStatus !== '확인'
      return isPending
        ? [
            `${revisionPlace} 규칙이 ${reviewStatus} 상태여서 판단을 보류합니다.`,
          ]
        : []
    }),
  )

export const isBlocked = ({
  reviewStatus,
  preview,
  revision,
}: RuleState): boolean => {
  const isPreview = reviewStatus === '초안' && preview
  const isPending = reviewStatus !== '확인' && !isPreview
  return !!reviewStatus && (isPending || revision.result !== '변경없음')
}

/** 사람이 확인하지 않은 규칙이 있는지 */
export const usesDraftRules = (rules: readonly RuleState[]): boolean =>
  rules.some(({status, reviewStatus}) => (reviewStatus ?? status) !== '확인')

/**
 * 판정에 쓴 규칙의 상태를 결과에 반영한다. 근거 조문이 바뀐 규칙이 있으면 결과를 확정하지 않고 확인필요로 둔다.
 * deciding은 결과를 정한 규칙, all은 근거로 보여 주는 것까지 더한 규칙이다.
 */
export const applyRuleState = <T extends ReviewItem>(
  review: T,
  deciding: readonly RuleState[],
  all: readonly RuleState[] = deciding,
): T => {
  const item = {...review, usesDraftRules: usesDraftRules(all)}
  const pending = reviewReasons(deciding)
  const reasons = [...revisionReasons(deciding), ...pending]
  if (reasons.length === 0) return item
  const {conclusions} = review
  const note = pending.length
    ? '아래는 미검수 규칙으로 계산한 참고값입니다.'
    : PAST_NOTE
  const blocked = deciding.some(isBlocked)
  return {
    ...item,
    applicability: '확인필요',
    headline: null,
    conclusions:
      !blocked && conclusions.length > 0 ? [note, ...conclusions] : [],
    ...(deciding.some(({reviewStatus}) => reviewStatus) && {
      calculation: null,
      judgments: [],
      legalBasis: review.legalBasis?.map((source) => {
        const pending = deciding.some(
          ({sourceTitle, reviewStatus}) =>
            sourceTitle === source.sourceTitle && reviewStatus !== '확인',
        )
        return pending
          ? {
              ...source,
              verificationStatus: '초안',
              summary: blocked ? [] : source.summary,
            }
          : source
      }),
    }),
    reasons: [...reasons, ...review.reasons],
  }
}
