import {compareArticles} from '@/regulation-limits/articleOrder'
import {describe, expect, it} from 'vitest'

describe('compareArticles', () => {
  it('조 번호를 숫자로 비교한다', () => {
    expect(['제100조', '제9조', '제59조'].sort(compareArticles)).toEqual([
      '제9조',
      '제59조',
      '제100조',
    ])
  })

  it('가지번호·항·호 순으로 비교한다', () => {
    const sorted = [
      '제59조의2',
      '제59조제4항제2호',
      '제59조제4항제1호',
      '제59조',
      '제60조',
    ].sort(compareArticles)
    expect(sorted).toEqual([
      '제59조',
      '제59조제4항제1호',
      '제59조제4항제2호',
      '제59조의2',
      '제60조',
    ])
  })

  it('별표 뒤의 호 번호를 숫자로 비교한다', () => {
    const sorted = [
      '제46조 별표 24제19호',
      '제46조 별표 24제9호',
      '제46조 별표 24제20호',
      '제46조 별표 24제10호',
    ].sort(compareArticles)
    expect(sorted).toEqual([
      '제46조 별표 24제9호',
      '제46조 별표 24제10호',
      '제46조 별표 24제19호',
      '제46조 별표 24제20호',
    ])
  })

  it('읽지 못하는 표기는 맨 뒤로 보낸다', () => {
    expect(['별표 1', '제3조'].sort(compareArticles)).toEqual([
      '제3조',
      '별표 1',
    ])
  })

  it('주차장 조례의 조항 뒤에 붙는 별표와 호도 숫자순으로 정렬한다', () => {
    const articles = [
      '제6조제1항, 별표 1 제2호',
      '제6조제1항, 별표 1 제10호',
      '제6조제1항, 별표 2 제1호',
      '별표 3 제2호',
      '별표 3 제10호',
    ]
    expect([...articles].reverse().sort(compareArticles)).toEqual(articles)
  })
})
