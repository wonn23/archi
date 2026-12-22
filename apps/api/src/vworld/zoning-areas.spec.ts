import {describe, expect, it} from 'vitest'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import type {AreaGeometry} from '@archi/types'
import {parcelUrl, parseParcel} from './utils/continuous-cadastral-map'
import {parseFeatures} from './utils/data-features'
import {bboxOf} from './utils/geometry'
import {parseZoningAreas, zoningLayerUrl} from './utils/zoning-layer'

const POLYGON: AreaGeometry = {
  type: 'Polygon',
  coordinates: [
    [
      [1055000, 1791000],
      [1055200, 1791000],
      [1055200, 1791100],
      [1055000, 1791100],
      [1055000, 1791000],
    ],
  ],
}

const ok = (properties: Record<string, string>, geometry = POLYGON) => ({
  response: {
    status: 'OK',
    result: {featureCollection: {features: [{properties, geometry}]}},
  },
})

describe('parcelUrl', () => {
  it('연속지적도 레이어를 pnu 속성 필터로 요청한다', () => {
    const url = new URL(
      parcelUrl({pnu: '1171010600100650021'}, 'KEY', 'http://localhost'),
    )
    expect(Object.fromEntries(url.searchParams)).toMatchObject({
      request: 'GetFeature',
      data: 'LP_PA_CBND_BUBUN',
      attrFilter: 'pnu:=:1171010600100650021',
      format: 'json',
      crs: 'EPSG:5179',
      key: 'KEY',
      domain: 'http://localhost',
    })
  })
})

describe('parseParcel', () => {
  it('필지 속성과 경계를 돌려준다', () => {
    const body = ok({
      pnu: '1171010600100650021',
      jibun: '65-21대',
      addr: '서울 송파구 신천동 65-21',
      jiga: '100000',
    })
    expect(parseParcel(body)).toEqual({
      pnu: '1171010600100650021',
      jibun: '65-21대',
      addr: '서울 송파구 신천동 65-21',
      jiga: '100000',
      geometry: POLYGON,
    })
  })

  it('결과가 없으면 null이다', () => {
    expect(parseParcel({response: {status: 'NOT_FOUND'}})).toBeNull()
  })
})

describe('zoningLayerUrl', () => {
  it('경계 상자를 BOX 지오메트리 필터로, 레이어마다 다른 데이터셋으로 요청한다', () => {
    const bbox: [number, number, number, number] = [
      1055000, 1791000, 1055200, 1791100,
    ]
    const city = new URL(zoningLayerUrl('도시지역', bbox, 'KEY'))
    expect(city.searchParams.get('data')).toBe('LT_C_UQ111')
    expect(city.searchParams.get('geomFilter')).toBe(
      'BOX(1055000,1791000,1055200,1791100)',
    )
    expect(city.searchParams.has('domain')).toBe(false)
    const datasets = (
      ['관리지역', '농림지역', '자연환경보전지역'] as const
    ).map((layer) =>
      new URL(zoningLayerUrl(layer, bbox, 'KEY')).searchParams.get('data'),
    )
    expect(datasets).toEqual(['LT_C_UQ112', 'LT_C_UQ113', 'LT_C_UQ114'])
  })
})

describe('parseZoningAreas', () => {
  it('용도지역 속성을 레이어 이름과 함께 돌려준다', () => {
    const body = ok({
      uname: '제1종일반주거지역',
      sido_name: '경기도',
      sigg_name: '안양시동안구',
      dyear: '2020',
      dnum: '12',
    })
    expect(parseZoningAreas('도시지역', body)).toEqual([
      {
        layer: '도시지역',
        uname: '제1종일반주거지역',
        sidoName: '경기도',
        siggName: '안양시동안구',
        dyear: '2020',
        dnum: '12',
        geometry: POLYGON,
      },
    ])
  })

  it('걸린 구역이 없으면 빈 배열이다', () => {
    expect(
      parseZoningAreas('농림지역', {response: {status: 'NOT_FOUND'}}),
    ).toEqual([])
  })
})

describe('parseFeatures', () => {
  it('오류 응답은 브이월드가 보낸 메시지와 코드를 담아 VworldResultError로 던진다', () => {
    const body = {
      response: {
        status: 'ERROR',
        error: {
          code: 'INCORRECT_KEY',
          text: '인증키 정보가 올바르지 않습니다.',
        },
      },
    }
    expect(() => parseFeatures(body)).toThrow(VworldResultError)
    expect(() => parseFeatures(body)).toThrow(
      '인증키 정보가 올바르지 않습니다. (INCORRECT_KEY)',
    )
  })

  it('형식이 다른 응답은 VworldResponseError로 던진다', () => {
    expect(() => parseFeatures(null)).toThrow(VworldResponseError)
    expect(() => parseFeatures({response: {status: 'OK'}})).toThrow(
      VworldResponseError,
    )
  })
})

describe('bboxOf', () => {
  it('Polygon의 경계 상자를 구한다', () => {
    expect(bboxOf(POLYGON)).toEqual([1055000, 1791000, 1055200, 1791100])
  })

  it('MultiPolygon은 모든 폴리곤을 아우르는 경계 상자를 구한다', () => {
    const multi: AreaGeometry = {
      type: 'MultiPolygon',
      coordinates: [
        [
          [
            [1055000, 1791000],
            [1055100, 1791000],
            [1055100, 1791100],
            [1055000, 1791000],
          ],
        ],
        [
          [
            [1055500, 1791300],
            [1055600, 1791300],
            [1055600, 1791400],
            [1055500, 1791300],
          ],
        ],
      ],
    }
    expect(bboxOf(multi)).toEqual([1055000, 1791000, 1055600, 1791400])
  })
})
