import {describe, expect, it} from 'vitest'
import {findProvisionReferences} from './provision-reference'

const LAWS = [
  '건축법',
  '건축법 시행령',
  '국토의 계획 및 이용에 관한 법률 시행령',
  '김천시 건축 조례',
  '포항시 건축 조례',
  '대구광역시 도시계획 조례',
  '김천시 주차장 설치 및 관리 조례',
  '울진군주차장조례',
].map((name) => ({
  name,
  abbreviation: name.startsWith('국토의 계획') ? '국토계획법 시행령' : null,
}))

const find = (question: string, laws = LAWS): string[] =>
  findProvisionReferences(question, laws).map(
    ({law, paths}) => `${law.name} ${paths.join('|')}`,
  )

describe('findProvisionReferences', () => {
  it.each([
    ['건축법 제61조', ['건축법 제61조']],
    ['건축법 시행령 제119조 내용 알려줘', ['건축법 시행령 제119조']],
    ['건축법시행령 119조', ['건축법 시행령 제119조']],
    ['「건축법」 제80조의2가 뭐야?', ['건축법 제80조의2']],
    ['건축법에서 정한 제61조', ['건축법 제61조']],
    ['울진군 주차장 조례 제3조', ['울진군주차장조례 제3조']],
  ])('법 이름과 번호로 찾는다: %s', (question, expected) => {
    expect(find(question)).toEqual(expected)
  })

  it('공식 약칭과 줄여 부른 조례 이름을 알아듣는다', () => {
    expect(find('국토계획법 시행령 제85조')).toEqual([
      '국토의 계획 및 이용에 관한 법률 시행령 제85조',
    ])
    expect(find('대구 도시계획 조례 제80조')).toEqual([
      '대구광역시 도시계획 조례 제80조',
    ])
    expect(find('김천시 주차장 조례 제18조')).toEqual([
      '김천시 주차장 설치 및 관리 조례 제18조',
    ])
  })

  it('시행령의 약칭이 비어 있으면 법률의 약칭으로 알아듣는다', () => {
    const laws = [
      {name: '스포츠산업 진흥법', abbreviation: '스포츠산업법'},
      {name: '스포츠산업 진흥법 시행령', abbreviation: null},
    ]
    expect(find('스포츠산업법 시행령 제5조', laws)).toEqual([
      '스포츠산업 진흥법 시행령 제5조',
    ])
    expect(find('스포츠산업법 제5조', laws)).toEqual([
      '스포츠산업 진흥법 제5조',
    ])
  })

  it('별표의 가지번호는 두 가지 표기로 찾는다', () => {
    expect(find('건축법 시행령 별표 1')).toEqual(['건축법 시행령 별표 1'])
    expect(find('건축법 시행령 별표1의 2')).toEqual([
      '건축법 시행령 별표 1의2|별표 1-2',
    ])
  })

  it('번호를 여러 개 적으면 앞에 적은 법을 이어서 쓴다', () => {
    expect(find('건축법 제61조제1항과 제80조')).toEqual([
      '건축법 제61조',
      '건축법 제80조',
    ])
    expect(find('건축법 제61조와 건축법 시행령 제86조')).toEqual([
      '건축법 제61조',
      '건축법 시행령 제86조',
    ])
  })

  it('번호만 적으면 모든 법에서 찾는다', () => {
    expect(find('제85조')).toHaveLength(LAWS.length)
  })

  it('이름의 뒤쪽만 적으면 그렇게 끝나는 법에서 찾는다', () => {
    expect(find('건축 조례 제33조')).toEqual([
      '김천시 건축 조례 제33조',
      '포항시 건축 조례 제33조',
    ])
  })

  it.each([
    '건축법 시행규칙 제5조',
    '녹색건축법 제5조',
    '서울특별시 건축 조례 제33조',
    '소방기본법 제5조',
  ])('저장하지 않은 법을 적으면 다른 법을 대신 찾지 않는다: %s', (question) => {
    expect(find(question)).toEqual([])
  })

  it.each([
    '제2종일반주거지역의 용적률',
    '공사비가 5조원인 건물',
    '건물 높이는 제61조',
    '별표에 있는 건축물',
  ])('번호가 없거나 어느 법인지 모르면 찾지 않는다: %s', (question) => {
    expect(find(question)).toEqual([])
  })
})
