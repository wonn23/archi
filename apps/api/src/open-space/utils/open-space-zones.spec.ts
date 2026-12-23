import Decimal from 'decimal.js'
import {describe, expect, it} from 'vitest'
import {toOpenSpaceZones} from './open-space-zones'

const part = (zoningDistrictName: string, area: string) => ({
  zoningDistrictName,
  geometryAreaSqm: new Decimal(area),
})

describe('toOpenSpaceZones', () => {
  it('도형이 없으면 이름만 돌려준다', () => {
    expect(toOpenSpaceZones(['일반상업지역'], null)).toEqual([
      {name: '일반상업지역', areaSqm: null},
    ])
  })

  it('교차 면적을 붙이고, 조각으로만 나온 용도지역은 뺀다', () => {
    const zones = toOpenSpaceZones(
      ['일반상업지역', '자연녹지지역', '준주거지역'],
      {
        parcelAreaSqm: new Decimal('100'),
        coveredAreaSqm: new Decimal('100'),
        parts: [part('일반상업지역', '99.456')],
        slivers: [part('자연녹지지역', '0.2')],
      },
    )
    expect(zones).toEqual([
      {name: '일반상업지역', areaSqm: '99.46'},
      {name: '준주거지역', areaSqm: null},
    ])
  })
})
