/** 공개공지등의 최소 면적 = 대지면적 × 비율. */
import Decimal from 'decimal.js'
import type {UsePath} from '@/common/utils/building-uses'
import {sqm} from './describe-rule'
import type {OpenSpaceRatio} from './rules'

export interface MinimumArea {
  percent: string
  /** 화면에 적는 값(㎡). 최소 면적이 실제보다 작아 보이지 않게 소수점 셋째 자리에서 올린다. */
  areaText: string
  /** 반올림하지 않은 계산식 */
  calculation: string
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
      return (
        ratio.bands.findLast(({fromSqm}) =>
          new Decimal(grossFloorArea).gte(fromSqm),
        )?.percent ?? null
      )
    case '용도별':
      return (
        uses
          .map((use) => ratio.items.find((item) => item.use === use)?.percent)
          .find((percent) => percent !== undefined) ?? null
      )
  }
}

export const minimumArea = (siteArea: string, percent: string): MinimumArea => {
  const area = new Decimal(siteArea).times(percent).div(100)
  const rounded = area.toDecimalPlaces(2, Decimal.ROUND_UP)
  const exact = area.toFixed()
  return {
    percent,
    areaText: sqm(rounded.toFixed()),
    calculation: `${sqm(new Decimal(siteArea).toFixed())} × ${percent}% = ${sqm(exact)}`,
  }
}
