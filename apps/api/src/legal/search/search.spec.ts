import {context, rank, type Title} from './ranking'
import {describe, it, expect} from 'vitest'
import type {DataSource} from 'typeorm'
import {SearchController} from './search.controller'
import {SearchService} from './search.service'
import {parseQuery} from './query'
describe('격리 원장 검색', () => {
  it('법령 약칭과 가지 조문을 구분한다', () => {
    expect(parseQuery('국토계획법 시행령 제84조의2 제1항 제3호')).toMatchObject(
      {name: '국토의계획및이용에관한법률시행령', path: '제84조의2제1항제3호'},
    )
  })
  it('오타는 선택지만 제시한다', () => {
    expect(parseQuery('주차대슈')).toMatchObject({
      name: '주차대슈',
      suggestions: ['주차대수'],
    })
  })
  it('원장 오류를 빈 검색 결과로 취급하지 않는다', async () => {
    const db = {
      query: async () => {
        throw new Error('연결 끊김')
      },
    } as unknown as DataSource
    const controller = new SearchController(new SearchService(db))
    await expect(
      controller.search({query: '건폐율', asOf: '2026-12-26'}),
    ).rejects.toMatchObject({
      status: 503,
      response: {error: {code: '원장접근불가'}},
    })
  })
})

describe('법규 명칭과 타 법규의 인용 구분', () => {
  const title: Title = {
    doc: 1,
    work: 2,
    edition: 3,
    title: '가람시 공원 조례',
    serial: '4',
    effective: '2025-01-01',
    jurisdiction: '1234567',
    authority: '가람시',
    kind: '조례',
    partial: false,
    issue: null,
  }
  const hit = {
    id: 5,
    edition: 3,
    body: '「가람시 공원 조례 시행규칙」에 따른다.',
    path: '제1조',
    digest: 'a',
    deleted: false,
    filePending: false,
  }
  const select = (q: string) => context(q, '2026-12-26', '1234567', [title])
  it.each([
    '가람시 공원 조례 시행규칙',
    '가람시공원조례시행규칙',
    '「가람시 공원 조례 시행규칙」',
  ])('미확보 명칭 %s 인용은 관련 근거로만 표시한다', (q) => {
    const r = rank(select(q), [hit])
    expect(r.missing.join()).toContain('미확보')
    expect(r.items.map((i) => i.scope)).toEqual(['관련 근거'])
  })
  it('명칭 일부가 겹쳐도 타 법규의 같은 번호를 반환하지 않는다', () => {
    const r = rank(select('공원 조례 제1조'), [hit])
    expect(r.items).toEqual([])
    expect(r.missing.join()).toContain('미확보')
  })
  it('목록에 있는 정식 명칭은 직접 검색한다', () => {
    const r = rank(select('가람시 공원 조례 제1조'), [hit])
    expect(r.items[0].scope).toBe('검색 범위')
    expect(r.missing.join()).not.toContain('미확보')
  })
  it.each([
    '부설주차장 설치 조례',
    '피난계단에 관한 규칙',
    '가람시 건축선 고시',
    '가상법 시행령',
    '가상법',
  ])('명칭 %s 중 일부 주제어만 검색하지 않는다', (q) => {
    const {parsed, missingTitle} = select(q)
    expect(missingTitle).toBe(true)
    expect(parsed.words).toEqual([parsed.raw])
  })
  it.each([
    '면적 산정 방법',
    '대지 안의 공지',
    '건축선',
    '부설주차장',
    '제84조',
  ])('일반 검색 %s 에 미확보 법규를 가정하지 않는다', (q) => {
    expect(select(q).missingTitle).toBe(false)
  })
})
