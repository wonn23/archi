/** 고른 용도를 용도지역 하나의 별표로 판정한다. 비어 있는 설계값은 문턱 앞뒤의 값을 모두 넣어 보고, 결과가 같을 때만 확정한다. */
import {groupBy, isEqual, omit, uniq, uniqBy} from 'lodash'
import type {UseNameOption} from '@/rule/building-use/constants/use-names'
import {partsOf, type UsePart} from '@/rule/building-use/constants/use-parts'
import {judgeUse, type UseFacts, type UseOutcome} from './judge-use'
import type {ReadAnnex} from './read-annex'

export interface UseInputs {
  /** 해당 용도 바닥면적 합계(㎡). 모르면 null */
  areaSqm: number | null
  siteAreaSqm: number | null
  floors: number | null
  hasPlan: boolean
}

export interface UseGroup {
  parts: UsePart[]
  outcome: UseOutcome
}

export type MissingInput = '연면적' | '대지면적' | '지상 층수'

export interface ZoneJudgment {
  /** 결과가 같은 용도끼리 묶은 것. 비어 있는 설계값 때문에 확정하지 못하면 null */
  groups: UseGroup[] | null
  /** 결과를 가르는데 비어 있는 설계값 */
  missing: MissingInput[]
  /** 설계값에 따라 나올 수 있는 판정 */
  possible: UseOutcome['verdict'][]
  /** 면적이 정해져도 별표 1의 어느 호인지 알 수 없으면 true */
  isUnclassified: boolean
}

/** 문턱 바로 아래와 문턱. 결과는 문턱에서만 달라지므로 이 값들만 넣어 보면 된다. */
const samples = (thresholds: number[]): number[] =>
  uniq([
    1,
    ...thresholds.flatMap((value) => [value - 0.0001, value, value + 0.0001]),
  ]).filter((value) => value > 0)

/** 4층 이하와 단지형 5층 이하(필로티 제외)를 가르는 층수 */
const FLOORS = [1, 5, 7]

/** 비어 있는 설계값마다 넣어 볼 값. 별표가 그 값을 따지지 않으면 하나만 넣는다. */
const candidatesOf = (
  {items, headers}: ReadAnnex,
  options: UseNameOption[],
  {areaSqm, siteAreaSqm, floors}: UseInputs,
): Record<MissingInput, number[]> => {
  const rules = items.flatMap(({parts}) => parts)
  const present = (values: (number | undefined)[]) =>
    values.filter((value) => value !== undefined)
  const usesFloors =
    headers.some(({maxFloors}) => maxFloors !== undefined) ||
    rules.some(({floorsFrom}) => floorsFrom !== undefined)
  return {
    연면적:
      areaSqm === null
        ? samples(
            present([
              ...rules.flatMap(({areaBelow, areaAtMost, areaFrom}) => [
                areaBelow,
                areaAtMost,
                areaFrom,
              ]),
              ...options.flatMap(({below, from}) => [below, from]),
            ]),
          )
        : [areaSqm],
    대지면적:
      siteAreaSqm === null
        ? samples(present(rules.map(({siteBelow}) => siteBelow)))
        : [siteAreaSqm],
    '지상 층수': floors === null ? (usesFloors ? FLOORS : [1]) : [floors],
  }
}

const groupParts = (
  annex: ReadAnnex,
  options: UseNameOption[],
  facts: UseFacts,
): UseGroup[] => {
  const {areaSqm} = facts
  const option = options.find(
    ({below, from}) =>
      (below === undefined || areaSqm < below) &&
      (from === undefined || areaSqm >= from),
  )
  const groups: UseGroup[] = []
  for (const part of option?.codes.flatMap(partsOf) ?? []) {
    const outcome = judgeUse(annex, part, facts)
    const same = groups.find((group) =>
      isEqual(resultOf(group.outcome), resultOf(outcome)),
    )
    if (same) {
      same.parts.push(part)
      same.outcome.positions = uniq([
        ...same.outcome.positions,
        ...outcome.positions,
      ])
    } else {
      groups.push({parts: [part], outcome})
    }
  }
  return groups
}

const resultOf = ({verdict, exceptions, conditions}: UseOutcome) => ({
  verdict,
  exceptions,
  conditions,
})

/** 용도가 속한 호가 면적에 따라 달라도 판정이 같으면 같은 결과로 본다. */
const summaryOf = (groups: UseGroup[]): string =>
  uniq(groups.map(({outcome}) => JSON.stringify(resultOf(outcome))))
    .sort()
    .join('\n')

export const judgeZone = (
  annex: ReadAnnex,
  options: UseNameOption[],
  inputs: UseInputs,
): ZoneJudgment => {
  const {hasPlan} = inputs
  const candidates = candidatesOf(annex, options, inputs)
  const cases = candidates['연면적'].flatMap((area) =>
    candidates['대지면적'].flatMap((site) =>
      candidates['지상 층수'].map((floor) => {
        const groups = groupParts(annex, options, {
          areaSqm: area,
          siteAreaSqm: site,
          floors: floor,
          hasPlan,
        })
        const values: Record<MissingInput, number> = {
          연면적: area,
          대지면적: site,
          '지상 층수': floor,
        }
        return {values, groups, summary: summaryOf(groups)}
      }),
    ),
  )
  const isSettled = uniqBy(cases, 'summary').length === 1
  // 다른 값은 그대로인데 결과가 달라지면 그 값이 결과를 가른다.
  const divides = (name: MissingInput): boolean =>
    Object.values(
      groupBy(cases, ({values}) => JSON.stringify(omit(values, name))),
    ).some((group) => uniqBy(group, 'summary').length > 1)
  const [first] = cases
  return {
    groups: isSettled ? first!.groups : null,
    missing: isSettled
      ? []
      : (['연면적', '대지면적', '지상 층수'] as const).filter(divides),
    possible: uniq(
      cases.flatMap(({groups}) =>
        groups.flatMap(({outcome}) => [
          outcome.verdict,
          ...outcome.exceptions.map(({verdict}) => verdict),
        ]),
      ),
    ),
    isUnclassified: isSettled && first!.groups.length === 0,
  }
}
