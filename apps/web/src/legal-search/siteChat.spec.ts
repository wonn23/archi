import {describe, expect, it} from 'vitest'
import {
  highlightedText,
  officialSource,
  parseChat,
  toChatPlan,
} from './siteChat'

describe('대지 법규 질문', () => {
  it('공식 링크의 시행일만 읽고 미제공 날짜를 추정하지 않는다', () => {
    expect(
      officialSource('https://www.law.go.kr/LSW/lsInfoP.do?efYd=20261217')
        ?.effectiveDate,
    ).toBe('2026. 12. 17')
    expect(
      officialSource('https://law.go.kr/LSW/ordinInfoP.do?ordinSeq=1')
        ?.effectiveDate,
    ).toBeUndefined()
    expect(officialSource('https://law.go.kr.invalid/')).toBeNull()
    expect(officialSource('javascript:alert(1)')).toBeNull()
  })
  it('원문과 단서를 보존하며 질문의 조사와 특수문자를 제외하고 강조한다', () => {
    const content = '제1조 건폐율 및 용적률. 다만 예외는 제외한다.'
    const pieces = highlightedText('건폐율과 용적률은? (.*)', content, '제1조')
    expect(pieces.join('')).toBe(content)
    expect(pieces.filter((_, i) => i % 2)).toEqual(['건폐율', '용적률'])
    expect(highlightedText('다른 질문', content, '제1조')[1]).toBe('제1조')
  })
  it('입력하지 않은 건축계획은 보내지 않는다', () => {
    expect(
      toChatPlan({
        buildingUse: '',
        groundFloors: 3,
        siteArea: 26002.599609375,
        buildingArea: null,
        grossFloorArea: 0,
        floorAreaForFar: undefined,
        parkingFloorArea: undefined,
      }),
    ).toEqual({groundFloors: 3, siteArea: 26002.5996})
  })
  it('근거 없는 응답과 미확인 조문을 유지하고 잘못된 응답은 거부한다', () => {
    const data = {
      answer: '확인 필요',
      sources: [],
      unverifiedReferences: ['제1조'],
      siteFacts: ['용도지역: 제2종일반주거지역'],
      model: 'test',
    }
    expect(parseChat(data)).toEqual(data)
    expect(() => parseChat({...data, answer: ' '})).toThrow()
  })
})
