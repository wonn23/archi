import {describe, expect, it} from 'vitest'
import {
  hasTerm,
  isKeywordOnly,
  toChunkWords,
  toQuestionTerms,
  toQuestionWords,
} from './search-words'

describe('toChunkWords', () => {
  it('한글은 두 글자씩 겹쳐 자르고 숫자와 영문은 그대로 둔다', () => {
    expect(toChunkWords('제목\n방화셔터 60cm LED')).toEqual([
      ...['제목', '제목', '제목'],
      ...['방화', '화셔', '셔터', '60', 'cm', 'led'],
    ])
  })

  it('본문에 여러 번 나온 낱말은 나온 횟수만큼 담는다', () => {
    expect(toChunkWords('제목\n농막, 농막').slice(3)).toEqual(['농막', '농막'])
  })

  it('글이 비어 있으면 낱말이 없다', () => {
    expect(toChunkWords('')).toEqual([])
  })
})

describe('toQuestionWords', () => {
  it.each([
    ['농막', ['농막']],
    ['농막은', ['농막']],
    [
      '방화셔터를 설치해야 하나요?',
      ['방화', '화셔', '셔터', '설치', '치해', '해야'],
    ],
    ['차면시설 기준은 무엇인가요', ['차면', '면시', '시설', '기준']],
    ['조경 조경', ['조경']],
    ['?', []],
  ])('%s', (question, words) => {
    expect(toQuestionWords(question)).toEqual(words)
  })

  it('조각과 질문이 같은 방식으로 나뉘어 서로 맞는다', () => {
    const chunkWords = toChunkWords('제목\n농촌체류형 쉼터를 설치하는 경우')
    const words = toQuestionWords('농촌체류형 쉼터')
    expect(words.every((word) => chunkWords.includes(word))).toBe(true)
  })
})

describe('toQuestionTerms와 hasTerm', () => {
  it('말마다 낱말을 묶고, 그 말이 통째로 든 글만 고른다', () => {
    const [term = []] = toQuestionTerms('방화셔터는 60분')

    expect(term).toEqual(['방화', '화셔', '셔터'])
    expect(hasTerm('제목\n방화셔터의 성능', term)).toBe(true)
    expect(hasTerm('제목\n방화문과 셔터', term)).toBe(false)
  })

  it('숫자는 말로 보지 않는다', () => {
    expect(toQuestionTerms('60')).toEqual([])
  })
})

describe('isKeywordOnly', () => {
  it.each([
    ['농막', true],
    ['김천시 농막', true],
    ['농막?', false],
    ['농막을 지을 수 있나요', false],
    ['제2종일반주거지역 안에서 건축할 수 있는 건축물', false],
  ])('%s → %s', (question, expected) => {
    expect(isKeywordOnly(question)).toBe(expected)
  })
})
