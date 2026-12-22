import {describe, expect, it} from 'vitest'
import {
  VworldResponseError,
  VworldResultError,
} from '@/common/errors/vworld.error'
import type {LandCharacteristic} from '@archi/types'
import {
  landCharacteristicsUrl,
  latestLandCharacteristic,
  parseLandCharacteristics,
} from './utils/land-characteristics'

const ITEM = {
  pnu: '2629010600111700002',
  ldCodeNm: '부산광역시 남구 대연동',
  lndpclAr: '11418',
  prposArea1Nm: '제2종일반주거지역',
  stdrYear: '2026',
  stdrMt: '01',
  lastUpdtDt: '2026-05-12',
} as LandCharacteristic

describe('landCharacteristicsUrl', () => {
  it('JSON 형식으로 최대 건수를 요청하고, 기준연도·도메인은 있을 때만 넣는다', () => {
    const url = new URL(landCharacteristicsUrl({pnu: ITEM.pnu}, 'KEY'))
    expect(Object.fromEntries(url.searchParams)).toEqual({
      key: 'KEY',
      pnu: ITEM.pnu,
      format: 'json',
      numOfRows: '1000',
      pageNo: '1',
    })

    const withYear = new URL(
      landCharacteristicsUrl(
        {pnu: ITEM.pnu, stdrYear: '2024'},
        'KEY',
        'http://localhost',
      ),
    )
    expect(withYear.searchParams.get('stdrYear')).toBe('2024')
    expect(withYear.searchParams.get('domain')).toBe('http://localhost')
  })
})

describe('parseLandCharacteristics', () => {
  it('field 배열을 항목으로 돌려준다', () => {
    const items = parseLandCharacteristics({
      landCharacteristicss: {
        field: [ITEM],
        totalCount: '1',
        resultCode: '',
        resultMsg: '',
      },
    })
    expect(items).toEqual([ITEM])
  })

  it('field가 객체 하나로 와도 배열로 바꾼다', () => {
    const items = parseLandCharacteristics({
      landCharacteristicss: {field: ITEM, totalCount: '1'},
    })
    expect(items).toEqual([ITEM])
  })

  it('조회 결과가 없으면 빈 배열을 돌려준다', () => {
    // 결과가 없으면 브이월드는 landCharacteristicss가 아닌 response 키로 응답한다.
    const body = {
      response: {
        pageNo: '1',
        resultCode: '',
        totalCount: '0',
        numOfRows: '1000',
        resultMsg: '',
      },
    }
    expect(parseLandCharacteristics(body)).toEqual([])
    expect(
      parseLandCharacteristics({landCharacteristicss: {totalCount: '0'}}),
    ).toEqual([])
  })

  it('오류 응답은 브이월드가 보낸 메시지와 코드를 담아 VworldResultError로 던진다', () => {
    const body = {
      landCharacteristicss: {
        resultCode: 'INCORRECT_KEY',
        resultMsg: '인증키 정보가 올바르지 않습니다.',
      },
    }
    expect(() => parseLandCharacteristics(body)).toThrow(VworldResultError)
    expect(() => parseLandCharacteristics(body)).toThrow(
      '인증키 정보가 올바르지 않습니다. (INCORRECT_KEY)',
    )
  })

  it('메시지·코드 없는 오류 응답도 VworldResultError로 던진다', () => {
    expect(() => parseLandCharacteristics({landCharacteristicss: {}})).toThrow(
      '브이월드가 오류로 응답했습니다 (UNKNOWN_ERROR)',
    )
  })

  it('형식이 다른 응답은 VworldResponseError로 던진다', () => {
    expect(() => parseLandCharacteristics(null)).toThrow(VworldResponseError)
    expect(() => parseLandCharacteristics({response: {}})).toThrow(
      VworldResponseError,
    )
  })
})

describe('latestLandCharacteristic', () => {
  it('같은 기준연도면 데이터기준일자가 가장 늦은 기록을 고른다', () => {
    const updated = {...ITEM, lastUpdtDt: '2026-11-13'}
    expect(latestLandCharacteristic([ITEM, updated])).toBe(updated)
    expect(latestLandCharacteristic([updated, ITEM])).toBe(updated)
  })

  it('데이터기준일자보다 기준연도·기준월을 먼저 비교한다', () => {
    const lastYear = {...ITEM, stdrYear: '2025', lastUpdtDt: '2026-12-01'}
    const july = {...ITEM, stdrMt: '07', lastUpdtDt: '2026-01-01'}
    expect(latestLandCharacteristic([lastYear, ITEM])).toBe(ITEM)
    expect(latestLandCharacteristic([ITEM, july])).toBe(july)
  })

  it('기록이 없으면 undefined를 돌려준다', () => {
    expect(latestLandCharacteristic([])).toBeUndefined()
  })
})
