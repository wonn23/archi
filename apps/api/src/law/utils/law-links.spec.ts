import type {DelegatingArticle} from '@/law-open-api/utils/law-linkage'
import {describe, expect, it} from 'vitest'
import {lawNameFromText, toLawLinks, toRangePaths} from './law-links'

const linksOf = (위임정보: unknown, ownName = '건축법') =>
  toLawLinks(
    [
      {
        조정보: {조문번호: '3', 조문제목: '적용 제외'},
        위임정보,
      } as DelegatingArticle,
    ],
    ownName,
    '전체',
  )

const citationOf = (article: object, 위임법령제목: string[], own?: string) =>
  linksOf(
    {위임구분: ['인용법령'], 위임법령제목, 위임법령조문정보: article},
    own,
  ).citations

describe('위임법령 응답을 연결로 바꾸기', () => {
  it('하위 법령의 조가 이 법의 조에서 위임받은 것으로 바꾼다', () => {
    const {delegations} = linksOf({
      위임구분: '시행령',
      위임법령제목: '건축법 시행령',
      위임법령조문정보: {
        위임법령조문번호: '3',
        위임법령조문가지번호: '3',
        위임법령조문제목: '도로',
      },
    })
    expect(delegations).toEqual([
      {
        names: ['건축법 시행령'],
        path: '제3조의3',
        title: '도로',
        toPath: '제3조',
      },
    ])
  })

  it('행정규칙은 조가 오지 않아 전체 자리를 쓰고, 자치법규는 쓰지 않는다', () => {
    const {delegations} = linksOf([
      {
        위임구분: '위임행정규칙',
        위임행정규칙조문정보: {위임행정규칙제목: '조경기준'},
      },
      {
        위임구분: '위임자치법규',
        위임자치법규조문정보: {위임자치법규제목: '가 조례'},
      },
    ])
    expect(delegations).toMatchObject([{names: ['조경기준'], path: '전체'}])
  })

  it('낫표의 이름으로 인용한 법을 정하고, 조까지 온 인용의 이름만 온 항목은 버린다', () => {
    const line = {조항호목: '제3조제1항', 라인텍스트: '「주차장법」 제19조'}
    const citations = citationOf(
      [
        {...line, 위임법령조문번호: '0'},
        {...line, 위임법령조문번호: '19', 위임법령조문제목: '부설주차장'},
        {
          조항호목: '제3조제2항',
          라인텍스트: '「하천법」',
          위임법령조문번호: '0',
        },
      ],
      ['하천법', '주차장법'],
    )
    expect(citations).toMatchObject([
      {
        fromTitle: '적용 제외',
        lawNames: ['주차장법'],
        toPath: '제19조',
        place: '제1항',
      },
      {lawNames: ['하천법'], toPath: '전체'},
    ])
  })

  it('별표 번호를 조 번호로 읽지 않는다', () => {
    const [citation] = citationOf(
      {라인텍스트: '별표 1의2', 위임법령조문번호: '1'},
      ['건축법', '건축법 시행령'],
      '건축법 시행령',
    )
    expect(citation).toMatchObject({
      lawNames: ['건축법 시행령'],
      toPath: '별표 1의2',
    })
  })

  it('시행령의 "법"은 그 법률이고, 여러 조는 처음과 끝을 적는다', () => {
    const [citation] = citationOf(
      {라인텍스트: '법 제40조부터 제47조', 위임법령조문번호: '40,41,47'},
      ['건축법', '주택법'],
      '건축법 시행령',
    )
    expect(citation).toMatchObject({
      lawNames: ['건축법'],
      toPath: '제40조',
      lastPath: '제47조',
    })
  })
})

describe('앞글로 인용한 법 정하기', () => {
  const body =
    '「국토계획법」 제37조, 제38조 및 같은 법 제51조에 따른 지역 밖은 제44조부터 제47조까지, 제57조를 적용하지 아니한다.'
  const nameOf = (line: string) =>
    lawNameFromText({body, items: []}, {place: '', line}, '건축법')

  it('묶음 앞에 법이 없으면 이 법, 낫표가 있으면 그 법으로 본다', () => {
    expect(nameOf('제44조부터 제47조')).toBe('건축법')
    expect(nameOf('제57조')).toBe('건축법')
    expect(nameOf('제38조')).toBe('국토계획법')
  })

  it('"이 법"은 이 법이다', () => {
    const text = {
      body: '「도로법」 제2조 및 이 법 제77조의11에 따른',
      items: [],
    }
    const ref = {place: '', line: '제77조의11'}
    expect(lawNameFromText(text, ref, '건축법')).toBe('건축법')
  })

  it('"같은 법"의 조와 글에 없는 조는 정하지 않는다', () => {
    expect(nameOf('제51조')).toBeNull()
    expect(nameOf('제99조')).toBeNull()
  })
})

describe('여러 조를 가리키는 인용', () => {
  it('저장한 법이면 사이의 가지조까지 넣고, 아니면 번호로 채운다', () => {
    const saved = [
      '제49조',
      '제50조',
      '제50조의2',
      '제51조',
      '제52조',
      '별표 1',
    ]
    expect(toRangePaths('제50조', '제51조', saved)).toEqual([
      '제50조',
      '제50조의2',
      '제51조',
    ])
    expect(toRangePaths('제7조', '제9조', [])).toEqual([
      '제7조',
      '제8조',
      '제9조',
    ])
  })
})
