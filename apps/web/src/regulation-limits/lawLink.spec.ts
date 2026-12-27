import {
  articleParts,
  formatArticle,
  lawAnnexUrl,
  lawArticleUrl,
  spaceProvisions,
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

describe('formatArticle 별표와 목', () => {
  it.each([
    ['제24조제1항제4호, 별표7', '제24조 제1항 제4호 별표 7'],
    ['제10조제1항, 별표 6 제1호', '제10조 제1항 별표 6 제1호'],
    ['제46조 별표 24제19호', '제46조 별표 24 제19호'],
    ['별표 5제1호가목1)', '별표 5 제1호 가목 1)'],
    ['제36조제1항제1호의2', '제36조 제1항 제1호의2'],
    ['별표 2제2-1호', '별표 2 제2-1호'],
    ['제16조제1항부터 제3항까지', '제16조 제1항부터 제3항까지'],
    ['제11조, 영 별표 1 비고 제1호', '제11조 영 별표 1 비고 제1호'],
    ['제30조, 제31조, 별표 6, 별표 7', '제30조, 제31조 별표 6, 별표 7'],
  ])('%s → %s', (article, expected) => {
    expect(formatArticle(article)).toBe(expected)
  })
})

describe('spaceProvisions', () => {
  it('문장 속 표기만 띄우고 나머지 글은 그대로 둔다', () => {
    expect(
      spaceProvisions('시행령(제27조의2제2항), 조례에 따름. 제3호다목적 시설'),
    ).toBe('시행령(제27조의2 제2항), 조례에 따름. 제3호다목적 시설')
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
    expect(lawArticleUrl({title: '건축법', article: '제61조제1항제2호'})).toBe(
      `https://www.law.go.kr/법령/${encodeURIComponent('건축법')}/제61조`,
    )
  })

  it('가지번호가 있는 조를 가리킨다', () => {
    expect(lawArticleUrl({title: '건축법', article: '제59조의2제4항'})).toMatch(
      /\/제59조의2$/,
    )
  })

  it('조례는 원문 주소의 일련번호로 그 시행본의 조를 가리킨다', () => {
    const reference = {
      title: '부천시 건축 조례',
      isOrdinance: true,
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199173',
    }
    expect(lawArticleUrl({...reference, article: '제27조제1항'})).toBe(
      'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199173&joNo=0027&docType=JO',
    )
    expect(lawArticleUrl({...reference, article: '제27조의2'})).toBe(
      'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199173&joNo=0027&joBrNo=02&docType=JO',
    )
  })

  it('일련번호를 모르는 조례는 공포번호로 같은 이름의 다른 지자체 조례와 구분한다', () => {
    expect(
      lawArticleUrl({
        title: '고성군 건축 조례',
        article: '제37조제1항',
        isOrdinance: true,
        promulgationNo: '2723',
      }),
    ).toBe(
      `https://www.law.go.kr/자치법규/${encodeURIComponent('고성군 건축 조례')}/(2723)/제37조`,
    )
  })

  it('법령에는 공포번호를 넣지 않는다', () => {
    expect(
      lawArticleUrl({
        title: '건축법',
        article: '제40조',
        promulgationNo: '2723',
      }),
    ).not.toContain('(2723)')
  })

  it('조 번호를 읽지 못하면 null이다', () => {
    expect(lawArticleUrl({title: '건축법', article: '별표 1'})).toBeNull()
  })
})

describe('lawAnnexUrl', () => {
  const query = (url: string | null) =>
    Object.fromEntries(new URL(url ?? '', 'http://archi.test').searchParams)

  it('조례 별표는 일련번호와 함께 본문을 여는 주소를 만든다', () => {
    expect(
      query(
        lawAnnexUrl({
          title: '김천시 도시계획 조례',
          article: '별표 7제4호',
          isOrdinance: true,
          sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112719',
        }),
      ),
    ).toEqual({
      title: '김천시 도시계획 조례',
      annex: '별표 7',
      serialNo: '2112719',
    })
  })

  it('주차장 조례의 영 별표는 주차장법 시행령의 별표를 가리킨다', () => {
    expect(
      lawAnnexUrl({
        title: '광양시 주차장 조례',
        article: '영 별표 1 비고 제1호',
        isOrdinance: true,
        sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
      }),
    ).toBe(
      `https://www.law.go.kr/법령별표서식/(${encodeURIComponent('주차장법시행령')},별표1)`,
    )
  })

  it('법령 별표는 법제처 별표 화면으로 바로 간다', () => {
    expect(
      lawAnnexUrl({title: '주차장법 시행령', article: '별표 1의2 제1호'}),
    ).toMatch(/^https:\/\/www\.law\.go\.kr\/법령별표서식\/\(.+,별표1의2\)$/)
  })

  it('별표가 아니면 null이다', () => {
    expect(lawAnnexUrl({title: '건축법', article: '제40조'})).toBeNull()
  })
})

describe('articleParts', () => {
  it('조는 법제처 조 링크로, 별표는 별표 본문으로 나눈다', () => {
    const parts = articleParts({
      title: '김천시 건축 조례',
      article: '제34조, 별표 4',
      isOrdinance: true,
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=9',
    })
    expect(parts).toMatchObject([
      {text: '제34조', separator: ''},
      {text: '별표 4', separator: ' '},
    ])
    expect(parts[0].href).toContain('joNo=0034')
    expect(parts[1].href).toMatch(/^\/api\/ordinance-annexes\/page\?/)
  })
})
