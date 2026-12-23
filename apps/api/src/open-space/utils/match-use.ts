/** 입력한 용도가 설치 대상 용도인지 가린다. */
import {uniq} from 'lodash'
import {narrowerUses, type UsePath} from '@/common/utils/building-uses'
import type {OpenSpaceRuleData, OpenSpaceTarget} from './rules'

export type UseMatch =
  /** 대상 용도에 속한다 */
  | {kind: '대상'; targets: OpenSpaceTarget[]}
  /** 입력한 용도 가운데 일부 세부 용도만 대상이다(예: 의료시설 가운데 종합병원) */
  | {kind: '일부대상'; targets: OpenSpaceTarget[]; uses: string[]}
  | {kind: '대상아님'}

const covers = (
  {uses, excludedUses}: OpenSpaceTarget,
  path: UsePath,
): boolean =>
  path.some((use) => uses.includes(use)) &&
  !path.some((use) => excludedUses.includes(use))

export const matchUse = (
  path: UsePath,
  rules: OpenSpaceRuleData[],
): UseMatch => {
  const all = rules.flatMap(({targets}) => targets)
  const covering = all.filter((target) => covers(target, path))
  if (covering.length > 0) return {kind: '대상', targets: covering}
  const narrower = narrowerUses(path[0]!)
  const uses = uniq(
    all.flatMap((target) =>
      target.uses.filter((use) =>
        narrower.some((item) => item[0] === use && covers(target, item)),
      ),
    ),
  )
  return uses.length > 0
    ? {
        kind: '일부대상',
        uses,
        targets: all.filter((target) =>
          target.uses.some((use) => uses.includes(use)),
        ),
      }
    : {kind: '대상아님'}
}

/** 용도 조건 안내. 조건 없이 대상으로 정한 규칙이 하나라도 있으면(조례가 넓힌 경우) 안내하지 않는다. */
export const targetNotes = (match: UseMatch): string[] => {
  if (match.kind === '대상아님') return []
  const notes = match.targets.map(({note}) => note)
  return notes.includes(null) ? [] : uniq(notes.filter((note) => note !== null))
}
