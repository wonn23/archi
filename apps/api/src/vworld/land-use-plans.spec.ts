import {describe, expect, it} from 'vitest'
import {VworldResponseError, VworldResultError} from '@/common/errors/vworld.error'
import type {LandUsePlan} from '@archi/types'
import {landUsePlansUrl, parseLandUsePlans} from './utils/land-use-plans'

const ITEM = {
  pnu: '2629010600111700002',
  ldCodeNm: '부산광역시 남구 대연동',
  cnflcAt: '1',
  cnflcAtNm: '포함',
  prposAreaDstrcCode: 'UQA122',
  prposAreaDstrcCodeNm: '제2종일반주거지역',
  lastUpdtDt: '2026-12-06',
} as LandUsePlan

describe('landUsePlansUrl', () => {
  it('JSON 형식으로 최대 건수를 요청하고, 저촉여부·도메인은 있을 때만 넣는다', () => {
    const url = new URL(landUsePlansUrl({pnu: ITEM.pnu}, 'KEY'))
    expect(Object.fromEntries(url.searchParams)).toEqual({
      key: 'KEY',
      pnu: ITEM.pnu,
      format: 'json',
      numOfRows: '1000',
      pageNo: '1',
    })

    const filtered = new URL(
      landUsePlansUrl({pnu: ITEM.pnu, cnflcAt: '2'}, 'KEY', 'http://localhost'),
    )
    expect(filtered.searchParams.get('cnflcAt')).toBe('2')
    expect(filtered.searchParams.get('domain')).toBe('http://localhost')
  })
})

describe('parseLandUsePlans', () => {
  it('field 배열을 항목으로 돌려준다', () => {
    const items = parseLandUsePlans({
      landUses: {field: [ITEM], totalCount: '1', resultCode: '', resultMsg: ''},
    })
    expect(items).toEqual([ITEM])
  })

  it('field가 객체 하나로 와도 배열로 바꾼다', () => {
    expect(parseLandUsePlans({landUses: {field: ITEM, totalCount: '1'}})).toEqual([ITEM])
  })

  it('저촉여부, 지역지구코드, 도면번호 순으로 정렬한다', () => {
    const plan = (cnflcAt: '1' | '2' | '3', prposAreaDstrcCode: string, manageNo: string) => ({
      ...ITEM,
      cnflcAt,
      prposAreaDstrcCode,
      manageNo,
    })
    const included1 = plan('1', 'UQA001', '2')
    const included2 = plan('1', 'UQQ600', '1')
    const included3 = plan('1', 'UQQ600', '2')
    const conflict = plan('2', 'UOA120', '1')
    const touching = plan('3', 'UQA001', '1')
    const field = [touching, included3, conflict, included2, included1]
    expect(parseLandUsePlans({landUses: {field, totalCount: '5'}})).toEqual([
      included1,
      included2,
      included3,
      conflict,
      touching,
    ])
  })

  it('조회 결과가 없으면 빈 배열을 돌려준다', () => {
    // 결과가 없으면 브이월드는 landUses가 아닌 response 키로 응답한다.
    const body = {response: {pageNo: '1', resultCode: '', totalCount: '0', numOfRows: '10', resultMsg: ''}}
    expect(parseLandUsePlans(body)).toEqual([])
    expect(parseLandUsePlans({landUses: {totalCount: '0'}})).toEqual([])
  })

  it('오류 응답은 브이월드가 보낸 메시지와 코드를 담아 VworldResultError로 던진다', () => {
    const body = {landUses: {resultCode: 'INVALID_KEY', resultMsg: '등록되지 않은 인증키입니다.'}}
    expect(() => parseLandUsePlans(body)).toThrow(VworldResultError)
    expect(() => parseLandUsePlans(body)).toThrow('등록되지 않은 인증키입니다. (INVALID_KEY)')
  })

  it('메시지·코드 없는 오류 응답도 VworldResultError로 던진다', () => {
    expect(() => parseLandUsePlans({landUses: {}})).toThrow(
      '브이월드가 오류로 응답했습니다 (UNKNOWN_ERROR)',
    )
  })

  it('형식이 다른 응답은 VworldResponseError로 던진다', () => {
    expect(() => parseLandUsePlans(null)).toThrow(VworldResponseError)
    expect(() => parseLandUsePlans({response: {}})).toThrow(VworldResponseError)
  })
})
