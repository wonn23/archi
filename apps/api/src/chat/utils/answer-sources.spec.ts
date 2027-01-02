import {describe, expect, it} from 'vitest'
import {readAnswer, type SourceChunk, toSources} from './answer-sources'

const toChunk = (
  path: string,
  seq: number,
  body: string,
  lawName = '김천시 도시계획 조례',
): SourceChunk => ({
  lawName,
  path,
  title: '용적률',
  seq,
  content: `${lawName} ${path} 용적률\n${body}`,
  sourceUrl: `url-${lawName}`,
})

describe('toSources', () => {
  it('같은 조문의 조각은 순서대로 이어 붙이고 제목은 한 번만 둔다', () => {
    const sources = toSources([
      toChunk('제64조', 1, '③ 완화'),
      toChunk('제64조', 0, '① 250퍼센트 이하'),
      toChunk('제64조', 1, '③ 완화'),
    ])

    expect(sources).toHaveLength(1)
    expect(sources[0]).toMatchObject({
      number: 1,
      path: '제64조',
      content: '김천시 도시계획 조례 제64조 용적률\n① 250퍼센트 이하\n③ 완화',
    })
  })

  it('이어지지 않는 조각 사이에는 생략했다고 적는다', () => {
    const [source] = toSources([
      toChunk('별표 1', 0, '가'),
      toChunk('별표 1', 4, '나'),
    ])
    expect(source!.content).toContain('가\n(중간 생략)\n나')
  })

  it('조문 번호가 같아도 법이 다르면 나누고, 찾은 순서로 번호를 붙인다', () => {
    const sources = toSources([
      toChunk('제64조', 0, '가', '주차장법'),
      toChunk('제64조', 0, '나', '건축법'),
    ])
    expect(sources.map(({number, lawName}) => [number, lawName])).toEqual([
      [1, '주차장법'],
      [2, '건축법'],
    ])
  })
})

describe('readAnswer', () => {
  const sources = toSources([
    toChunk('제85조', 0, '별표 1의2에 따른다'),
    toChunk('제64조', 0, '250퍼센트 이하'),
  ])

  it('답변에 적힌 번호의 근거만 돌려준다', () => {
    const {answer, sources: cited} = readAnswer('250퍼센트입니다 [2].', sources)
    expect(answer).toBe('250퍼센트입니다 [2].')
    expect(cited.map(({path}) => path)).toEqual(['제64조'])
  })

  it('보내지 않은 번호는 지우고, 묶어 적은 번호는 나눈다', () => {
    const {answer, sources: cited} = readAnswer('가 [1, 2] 나 [9]', sources)
    expect(answer).toBe('가 [1][2] 나 ')
    expect(cited).toHaveLength(2)
  })

  it('다른 모양의 괄호로 적은 번호도 근거로 읽는다', () => {
    const {answer, sources: cited} = readAnswer('250퍼센트【2】', sources)
    expect(answer).toBe('250퍼센트[2]')
    expect(cited).toHaveLength(1)
  })

  it('번호 옆에 적은 항은 대괄호 밖으로 옮긴다', () => {
    const {answer, sources: cited} = readAnswer('2.5미터 [2 제2항]', sources)
    expect(answer).toBe('2.5미터 제2항[2]')
    expect(cited).toHaveLength(1)
  })

  it.each([
    ['[2-⑨-1]', '[2]'],
    ['[2-④]', '[2]'],
    ['[2-제9항-제1호]', '[2]'],
    ['[2–⑨]', '[2]'],
    ['[1-②, 2-⑨-1]', '[1][2]'],
    ['[9-①]', ''],
  ])('번호에 항·호를 붙여 적은 %s은 앞의 번호만 읽는다', (mark, expected) => {
    const {answer, sources: cited} = readAnswer(`설치한다 ${mark}.`, sources)
    expect(answer).toBe(`설치한다 ${expected}.`)
    expect(cited.map(({number}) => `[${number}]`).join('')).toBe(expected)
  })

  it('대괄호로 적은 날짜는 근거 번호로 보지 않고 그대로 둔다', () => {
    const {answer, sources: cited} = readAnswer('[2026-12-31] 시행', sources)
    expect(answer).toBe('[2026-12-31] 시행')
    expect(cited).toHaveLength(0)
  })

  it('자료에 없는 조·별표 번호를 알린다. 띄어쓰기는 가리지 않는다', () => {
    const {unverifiedReferences} = readAnswer(
      '제 85조와 별표 1의2, 제99조의2에 따릅니다 [1]',
      sources,
    )
    expect(unverifiedReferences).toEqual(['제99조의2'])
  })
})
