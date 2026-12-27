import type {ReviewAuthorityLevel} from '@archi/types'
import {pick} from 'lodash'
import type {Rule} from '@/legal/rules/entities/rule.entity'

/** 종류별 값 테이블의 한 행. 공통 정보는 rule에 있다 */
export interface RuleDetail {
  ruleId: string
  rule: Rule
}

/** 규칙의 공통 정보 가운데 계산과 화면에서 쓰는 것 */
export const RULE_FIELDS = [
  'authorityLevel',
  'jurisdiction',
  'itemKey',
  'sourceTitle',
  'sourceArticle',
  'sourceUrl',
  'sourceText',
  'serialNo',
  'promulgationNo',
  'effectiveFrom',
  'effectiveTo',
  'verificationStatus',
  'extractedBy',
  'createdAt',
] as const satisfies readonly (keyof Rule)[]

type RuleFields = Omit<
  Pick<Rule, (typeof RULE_FIELDS)[number]>,
  'authorityLevel' | 'sourceText'
>

/** 규칙의 공통 정보와 값을 한 객체로 합친 것. 계산 함수는 이 모양을 받는다 */
export type FlatRule<
  T extends RuleDetail,
  Level extends ReviewAuthorityLevel = ReviewAuthorityLevel,
> = Omit<T, keyof RuleDetail> &
  RuleFields & {
    id: string
    authorityLevel: Level
    sourceText: string
    /** 수치가 적힌 조문(legal_provision.id). rule.provisions를 함께 읽지 않았거나 연결하지 못했으면 null */
    provisionId: string | null
  }

/** 값 테이블의 행을 rule의 공통 정보와 합친다. 조회할 때 rule을 함께 읽어야 한다 */
export const toFlatRule = <
  T extends RuleDetail,
  Level extends ReviewAuthorityLevel = ReviewAuthorityLevel,
>(
  detail: T,
): FlatRule<T, Level> => {
  const {ruleId, rule, ...values} = detail
  const {provisions = [], sourceText} = rule
  const direct = provisions.find(({role}) => role === '직접')
  return {
    ...values,
    ...pick(rule, RULE_FIELDS),
    id: ruleId,
    sourceText: sourceText ?? '',
    provisionId: direct?.provisionId ?? null,
  } as unknown as FlatRule<T, Level>
}
