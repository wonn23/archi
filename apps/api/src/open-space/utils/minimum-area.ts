/** 공개공지등의 최소 면적 = 대지면적 × 비율. */
import Decimal from 'decimal.js'
import {sqm} from '@/common/review/format-area'
import {isKnownUse, type UsePath} from '@/common/utils/building-uses'
import type {OpenSpaceBand, OpenSpaceRatio} from './rules'

export interface MinimumArea {
  percent: string
  /** areaText의 숫자(㎡) */
  areaSqm: string
  /** 화면에 적는 값(㎡). 최소 면적이 실제보다 작아 보이지 않게 소수점 셋째 자리에서 올린다. */
  areaText: string
  /** 반올림하지 않은 계산식 */
  calculation: string
}

const bandPercent = (
  bands: OpenSpaceBand[],
  grossFloorArea: string,
): string | null =>
  bands.findLast(({fromSqm}) => new Decimal(grossFloorArea).gte(fromSqm))
    ?.percent ?? null

/**
 * 구체적인 용도부터 찾은 비율. 층수처럼 용도가 아닌 조건의 비율도 맞으면 큰 쪽을 쓴다.
 */
const usePercent = (
  items: Array<{use: string; percent: string}>,
  uses: UsePath,
): string | null => {
  const found = uses
    .map((use) => items.find((item) => item.use === use))
    .filter((item) => item !== undefined)
  const conditions = found.filter(({use}) => !isKnownUse(use))
  const byUse = found.find(({use}) => isKnownUse(use))
  const percents = [...(byUse ? [byUse] : []), ...conditions].map(
    ({percent}) => percent,
  )
  return percents.length > 0 ? Decimal.max(...percents).toFixed() : null
}

/** 이 용도와 규모에 맞는 비율(%). 조례가 정하지 않았으면 null */
export const ratioPercent = (
  ratio: OpenSpaceRatio,
  uses: UsePath,
  grossFloorArea: string,
): string | null => {
  switch (ratio.kind) {
    case '단일':
      return ratio.percent
    case '면적구간':
      return ratio.untilSqm && new Decimal(grossFloorArea).gte(ratio.untilSqm)
        ? null
        : bandPercent(ratio.bands, grossFloorArea)
    case '용도별':
      return usePercent(ratio.items, uses)
    case '용도별면적구간': {
      const item = uses
        .map((use) => ratio.items.find((group) => group.uses.includes(use)))
        .find((group) => group !== undefined)
      return item ? bandPercent(item.bands, grossFloorArea) : null
    }
  }
}

export const minimumArea = (siteArea: string, percent: string): MinimumArea => {
  const area = new Decimal(siteArea).times(percent).div(100)
  const rounded = area.toDecimalPlaces(2, Decimal.ROUND_UP)
  const exact = area.toFixed()
  return {
    percent,
    areaSqm: rounded.toFixed(),
    areaText: sqm(rounded.toFixed()),
    calculation: `${sqm(new Decimal(siteArea).toFixed())} × ${percent}% = ${sqm(exact)}`,
  }
}
