import {
  formatArticle,
  lawArticleUrl,
  splitProvision,
} from '@/regulation-limits/lawLink'
import {describe, expect, it} from 'vitest'

describe('formatArticle', () => {
  it('조·항·호 사이를 띄어 쓴다', () => {
    expect(formatArticle('제38조제1항제3호')).toBe('제38조 제1항 제3호')
  })

  it('가지번호가 있는 조도 띄어 쓴다', () => {
    expect(formatArticle('제59조의2제4항')).toBe('제59조의2 제4항')
  })

  it('이미 띄어 쓴 표기와 조만 있는 표기는 그대로 둔다', () => {
    expect(formatArticle('제40조')).toBe('제40조')
    expect(formatArticle('제36조 제1항')).toBe('제36조 제1항')
  })
})

describe('splitProvision', () => {
  it('법령명과 조문으로 나눈다', () => {
    expect(splitProvision('건축법 시행령 제86조제1항')).toEqual({
      title: '건축법 시행령',
      article: '제86조제1항',
    })
  })

  it('조 번호가 없으면 null이다', () => {
    expect(splitProvision('건축법')).toBeNull()
  })
})

describe('lawArticleUrl', () => {
  it('법령은 조까지 가리키는 주소를 만든다', () => {
    expect(lawArticleUrl('건축법', '제40조')).toBe(
      `https://www.law.go.kr/법령/${encodeURIComponent('건축법')}/제40조`,
    )
    expect(lawArticleUrl('건축법', '제61조제1항제2호')).toContain('/제61조')
    expect(lawArticleUrl('건축법', '제61조제1항제2호')).not.toContain('항')
  })

  it('가지번호가 있는 조를 가리킨다', () => {
    expect(lawArticleUrl('건축법', '제59조의2제4항')).toMatch(/\/제59조의2$/)
  })

  it('조례는 자치법규 주소를 만든다', () => {
    expect(lawArticleUrl('김천시 건축 조례', '제36조제1항', true)).toMatch(
      /^https:\/\/www\.law\.go\.kr\/자치법규\/.+\/제36조$/,
    )
  })

  it('조례는 공포번호를 넣어 같은 이름의 다른 지자체 조례와 구분한다', () => {
    expect(lawArticleUrl('고성군 건축 조례', '제37조제1항', true, '2723')).toBe(
      `https://www.law.go.kr/자치법규/${encodeURIComponent('고성군 건축 조례')}/(2723)/제37조`,
    )
  })

  it('법령에는 공포번호를 넣지 않는다', () => {
    expect(lawArticleUrl('건축법', '제40조', false, '2723')).not.toContain(
      '(2723)',
    )
  })

  it('조 번호를 읽지 못하면 null이다', () => {
    expect(lawArticleUrl('건축법', '별표 1')).toBeNull()
  })
})
