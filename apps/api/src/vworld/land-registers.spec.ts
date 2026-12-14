import {describe, expect, it} from 'vitest'
import {VworldResponseError, VworldResultError} from '@/common/errors/vworld.error'
import type {LandRegister} from '@archi/types'
import {
  landRegistersUrl,
  latestLandRegister,
  parseLandRegisters,
} from './utils/land-registers'

const ITEM = {
  pnu: '1111010100100890025',
  ldCodeNm: '서울특별시 종로구 청운동',
  mnnmSlno: '89-25',
  regstrSeCodeNm: '토지대장',
  lndcgrCodeNm: '대',
  lndpclAr: '376.9',
  lastUpdtDt: '2026-11-04',
} as LandRegister

describe('landRegistersUrl', () => {
  it('JSON 형식으로 최대 건수를 요청하고, 도메인은 있을 때만 넣는다', () => {
    const url = new URL(landRegistersUrl({pnu: ITEM.pnu}, 'KEY'))
    expect(Object.fromEntries(url.searchParams)).toEqual({
      key: 'KEY',
      pnu: ITEM.pnu,
      format: 'json',
      numOfRows: '1000',
      pageNo: '1',
    })

    const withDomain = new URL(landRegistersUrl({pnu: ITEM.pnu}, 'KEY', 'http://localhost'))
    expect(withDomain.searchParams.get('domain')).toBe('http://localhost')
  })
})

describe('parseLandRegisters', () => {
  it('중첩된 ladfrlVOList 배열을 항목으로 돌려준다', () => {
    const body = {
      ladfrlVOList: {pageNo: '1', ladfrlVOList: [ITEM], totalCount: '1', error: '', message: ''},
    }
    expect(parseLandRegisters(body)).toEqual([ITEM])
  })

  it('목록이 객체 하나로 와도 배열로 바꾼다', () => {
    expect(parseLandRegisters({ladfrlVOList: {ladfrlVOList: ITEM, totalCount: '1'}})).toEqual([ITEM])
  })

  it('조회 결과가 없으면 빈 배열을 돌려준다', () => {
    // 결과가 없으면 브이월드는 ladfrlVOList가 아닌 response 키로 응답한다.
    const body = {response: {pageNo: '1', totalCount: '0', error: '', message: '', numOfRows: '1000'}}
    expect(parseLandRegisters(body)).toEqual([])
    expect(parseLandRegisters({ladfrlVOList: {totalCount: '0'}})).toEqual([])
  })

  it('오류 응답은 브이월드가 보낸 메시지와 코드를 담아 VworldResultError로 던진다', () => {
    const body = {ladfrlVOList: {error: 'INVALID_KEY', message: '등록되지 않은 인증키입니다.'}}
    expect(() => parseLandRegisters(body)).toThrow(VworldResultError)
    expect(() => parseLandRegisters(body)).toThrow('등록되지 않은 인증키입니다. (INVALID_KEY)')
  })

  it('메시지·코드 없는 오류 응답도 VworldResultError로 던진다', () => {
    expect(() => parseLandRegisters({ladfrlVOList: {}})).toThrow(
      '브이월드가 오류로 응답했습니다 (UNKNOWN_ERROR)',
    )
  })

  it('형식이 다른 응답은 VworldResponseError로 던진다', () => {
    expect(() => parseLandRegisters(null)).toThrow(VworldResponseError)
    expect(() => parseLandRegisters({response: {}})).toThrow(VworldResponseError)
  })
})

describe('latestLandRegister', () => {
  it('데이터기준일자가 가장 늦은 기록을 고른다', () => {
    const older = {...ITEM, lastUpdtDt: '2025-11-04'}
    expect(latestLandRegister([older, ITEM])).toBe(ITEM)
  })

  it('기록이 없으면 undefined를 돌려준다', () => {
    expect(latestLandRegister([])).toBeUndefined()
  })
})
