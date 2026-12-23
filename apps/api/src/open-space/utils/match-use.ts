/** 입력한 용도와 층수가 설치 대상인지 가린다. */
import Decimal from 'decimal.js'
import {partition, uniq} from 'lodash'
import {narrowerUses, type UsePath} from '@/common/utils/building-uses'
import type {OpenSpaceRuleData, OpenSpaceTarget} from './rules'

/** 결과가 갈리는 경우 하나 */
export interface UseOption {
  kind: '세부용도' | '조건'
  label: string
  /** 비율을 찾을 때 쓰는 이름 */
  uses: UsePath
  targets: OpenSpaceTarget[]
}

export type UseMatch =
  /** 대상 용도에 속한다 */
  | {kind: '대상'; targets: OpenSpaceTarget[]; uses: UsePath}
  /** 일부 세부 용도이거나 조건에 맞을 때만 대상이다(예: 의료시설 가운데 종합병원, 16층 이상) */
  | {kind: '일부대상'; targets: OpenSpaceTarget[]; options: UseOption[]}
  | {kind: '대상아님'}

const covers = (
  {uses, excludedUses, condition}: OpenSpaceTarget,
  path: UsePath,
): boolean =>
  (path.some((use) => uses.includes(use)) ||
    (uses.length === 0 && condition !== undefined)) &&
  !path.some((use) => excludedUses.includes(use))

/** 조건에 맞는지. 입력으로 가릴 수 없으면 null */
const isMet = (
  {condition}: OpenSpaceTarget,
  floors: number | null,
): boolean | null => {
  if (!condition) return true
  if (condition.minFloors === null || floors === null) return null
  return floors >= condition.minFloors
}

const conditionLabels = (targets: OpenSpaceTarget[]): string[] =>
  uniq(targets.flatMap(({condition}) => (condition ? [condition.label] : [])))

const narrowerOption = (
  path: UsePath,
  targets: OpenSpaceTarget[],
): UseOption[] => {
  const narrower = narrowerUses(path[0]!)
  const uses = uniq(
    targets.flatMap((target) =>
      target.uses.filter((use) =>
        narrower.some((item) => item[0] === use && covers(target, item)),
      ),
    ),
  )
  return uses.length > 0
    ? [
        {
          kind: '세부용도',
          label: uses.join(', '),
          uses,
          targets: targets.filter((target) =>
            target.uses.some((use) => uses.includes(use)),
          ),
        },
      ]
    : []
}

/** floors는 지상 층수. 모르면 null */
export const matchUse = (
  path: UsePath,
  rules: OpenSpaceRuleData[],
  floors: number | null,
): UseMatch => {
  const all = rules.flatMap(({targets}) => targets)
  const covering = all.filter((target) => covers(target, path))
  const met = covering.filter((target) => isMet(target, floors) === true)
  if (met.length > 0) {
    return {
      kind: '대상',
      targets: met,
      uses: [...path, ...conditionLabels(met)],
    }
  }
  const [conditional, plain] = partition(
    all,
    ({condition}) => condition !== undefined,
  )
  const unsure = conditional.filter(
    (target) => covers(target, path) && isMet(target, floors) === null,
  )
  const options: UseOption[] = [
    ...narrowerOption(path, plain),
    ...unsure.map((target) => ({
      kind: '조건' as const,
      label: target.condition!.label,
      uses: [...path, target.condition!.label],
      targets: [target],
    })),
  ]
  return options.length > 0
    ? {
        kind: '일부대상',
        options,
        targets: options.flatMap(({targets}) => targets),
      }
    : {kind: '대상아님'}
}

/** 대상 규모의 하한 가운데 가장 작은 값(㎡) */
export const smallestFloorArea = (targets: OpenSpaceTarget[]): string =>
  Decimal.min(...targets.map(({minFloorAreaSqm}) => minFloorAreaSqm)).toFixed()

/** 용도 조건 안내. 조건 없이 대상으로 정한 규칙이 하나라도 있으면(조례가 넓힌 경우) 안내하지 않는다. */
export const targetNotes = (match: UseMatch): string[] => {
  if (match.kind === '대상아님') return []
  const notes = match.targets.map(({note}) => note)
  return notes.includes(null) ? [] : uniq(notes.filter((note) => note !== null))
}
