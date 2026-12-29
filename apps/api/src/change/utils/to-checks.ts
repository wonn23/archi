import {isAbolished} from '@/common/constants/revision-types'
import {WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import type {RuleSet} from '@/rule/entities/rule-set.entity'
import type {
  ChangeCheck,
  ChangeCheckReason,
} from '@/change/entities/change-check.entity'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {toSeoulDate} from '@/common/utils/seoul-today'
import {uniqBy} from 'lodash'
import {findReached, type LinkGraph} from './impact'
import type {PlaceChange, VersionPair} from './version-diff'

// 두 버전의 차이에서 사람이 다시 확인할 일을 만든다. DB를 쓰지 않는 순수 함수다

export type NewCheck = Pick<
  ChangeCheck,
  'causeId' | 'targetRuleSetId' | 'targetProvisionId' | 'reason'
>

/** 규칙 묶음을 만들 때 대조한 글 하나 */
export interface BasisRow {
  ruleSet: Pick<RuleSet, 'id' | 'regionCode' | 'status' | 'createdAt'>
  textId: string
  provisionId: string
}

interface ToChecksParams {
  /** 없어진 자리에도 'DELETED' 글이 이어져 있어 모든 변경에 next가 있다 */
  diff: VersionPair<LawVersion> & {changes: PlaceChange[]}
  /** 새 버전의 시행일에 살아 있는 연결 */
  graph: LinkGraph
  basis: BasisRow[]
  /** 묶음을 새 것으로 바꾼 날(rule_set.id → 시행일) */
  replacedFrom: Map<string, string>
}

const REASONS = {추가: '신설', 수정: '변경', 삭제: '삭제'} as const

/**
 * 바뀐 자리마다 닿는 규칙 묶음에 할 일을 만들고, 닿은 묶음이 없으면 그 조문에 만든다.
 */
export const toChecks = (params: ToChecksParams): NewCheck[] => {
  const {diff, graph, basis, replacedFrom} = params
  const {previous, next, changes} = diff
  const {law, effectiveDate} = next
  // 법령은 법제처가 시행일마다 합친 글을 준다. 조례는 나중에 시행되는 글에 먼저 시행된 개정이 빠져 있을 수 있다
  const isOvertaken =
    law.kind !== '법령' && next.promulgatedDate < previous.promulgatedDate
  const toReason = (change: PlaceChange): ChangeCheckReason =>
    isOvertaken ? '병합확인' : REASONS[change.kind]

  const found = changes.map((change) => {
    const {provisionId, previous: before, next: placed} = change
    const textIds = [before, placed].flatMap((text) => text?.textId ?? [])
    const {dependents, regional} = findReached(graph, provisionId, textIds)
    const reached = basis.filter(({ruleSet, provisionId: place}) => {
      const isInRegion = ruleSet.regionCode.startsWith(law.regionCode)
      return (
        ruleSet.status !== '폐기' &&
        (dependents.has(place) || (regional.has(place) && isInRegion))
      )
    })
    const sets = uniqBy(
      reached.map(({ruleSet}) => ruleSet),
      'id',
    )
    const targets = sets.filter(({id, createdAt}) => {
      const own = basis.filter(
        (row) => row.ruleSet.id === id && row.provisionId === provisionId,
      )
      const isDirect = own.length > 0
      // 새 글을 이미 대조했거나, 묶음을 만들 때 이미 시행 중이던 연계 조문의 개정이면 다시 볼 일이 없다
      const isReflected = isDirect
        ? own.some(({textId}) => textId === placed!.textId)
        : effectiveDate <= toSeoulDate(createdAt)
      const replacedDate = replacedFrom.get(id)
      const isReplaced =
        replacedDate !== undefined && replacedDate < effectiveDate
      return !isReflected && !isReplaced
    })
    return {change, isReached: sets.length > 0, targets}
  })
  const ruleChecks = found.flatMap(({change, targets}) =>
    targets.map(({id}) => ({
      causeId: change.next!.id,
      targetRuleSetId: id,
      targetProvisionId: null,
      reason: toReason(change),
    })),
  )
  // 폐지되면 모든 조문이 없어진다. 규칙과 관계없으면 법 하나에 한 건만 적는다
  const hasAbolished = isAbolished(next.revisionType)
  const provisionChecks = found
    .filter(
      ({change, isReached}) =>
        !isReached && (!hasAbolished || change.path === WHOLE_LAW_PATH),
    )
    .map(({change}) => ({
      causeId: change.next!.id,
      targetRuleSetId: null,
      targetProvisionId: change.provisionId,
      reason: toReason(change),
    }))
  return [...ruleChecks, ...provisionChecks]
}
