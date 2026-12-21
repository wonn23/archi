import {describe, expect, it} from 'vitest'
import {
  classifyHeightArticle,
  lawArticleText,
  lawArticleUnits,
  ordinanceJurisdictionCandidates,
  toLawHeightArticle,
  toOrdinanceHeightArticles,
} from './utils/height-articles'

describe('classifyHeightArticle', () => {
  it('가로구역별 높이 제한은 STREET_BLOCK이다', () => {
    expect(
      classifyHeightArticle('가로구역별 건축물 높이 제한', '시장이'),
    ).toEqual({
      topic: 'STREET_BLOCK',
      matchedBy: ['조 제목에 "가로구역" 포함'],
    })
  })

  it('일조 높이 제한은 SUNLIGHT이다', () => {
    expect(
      classifyHeightArticle('일조 등의 확보를 위한 건축물의 높이 제한', '①')
        ?.topic,
    ).toBe('SUNLIGHT')
  })

  it('높이 제한 완화·특례는 가로구역·높이보다 먼저 가른다', () => {
    expect(classifyHeightArticle('건축물의 높이 제한 완화', '④')?.topic).toBe(
      'RELAXATION',
    )
    expect(classifyHeightArticle('건축물의 높이 제한 특례', '④')?.topic).toBe(
      'SPECIAL',
    )
    expect(
      classifyHeightArticle(
        '최고높이가 정해지지 않은 구역의 건축물의 높이 제한 완화',
        '④',
      )?.topic,
    ).toBe('RELAXATION')
  })

  it('층수 조문은 HEIGHT_FLOOR이다', () => {
    expect(
      classifyHeightArticle('맞벽 대상 건축물의 층수 등', '3층 이하')?.topic,
    ).toBe('HEIGHT_FLOOR')
  })

  it('제목에 낱말이 없어도 본문이 높이 제한 조문을 인용하고 높이를 말하면 RELATED이다', () => {
    const result = classifyHeightArticle(
      '공개공지 등의 확보',
      '건축물높이의 제한 완화 : 법 제60조에 따른 높이제한 기준',
    )
    expect(result?.topic).toBe('RELATED')
    expect(result?.matchedBy[0]).toContain('법 제60조')
  })

  it('건축법 시행령 이름을 다 적은 인용도 찾는다', () => {
    expect(
      classifyHeightArticle(
        '특례',
        '건축법 시행령 제82조에 따라 높이를 완화한다',
      )?.topic,
    ).toBe('RELATED')
  })

  it('다른 법의 같은 조 번호는 건축법 인용으로 보지 않는다', () => {
    expect(
      classifyHeightArticle('특례', '주택법 제60조에 따른 높이'),
    ).toBeNull()
    expect(
      classifyHeightArticle(
        '특례',
        '국토의 계획 및 이용에 관한 법률 시행령 제86조의 높이',
      ),
    ).toBeNull()
  })

  it('높이 제한 조문을 인용해도 높이·층수 이야기가 없으면 건너뛴다', () => {
    expect(
      classifyHeightArticle('녹지 확보', '법 제61조에 따른 조경'),
    ).toBeNull()
  })

  it('특별가로구역·지표높이·이행강제금·기능 조는 건너뛴다', () => {
    expect(classifyHeightArticle('특별가로구역의 지정', '도로')).toBeNull()
    expect(
      classifyHeightArticle('건축선 후퇴 부분의 지표높이 및 바닥포장', '높이'),
    ).toBeNull()
    expect(
      classifyHeightArticle('이행강제금의 부과', '법 제60조 높이 위반'),
    ).toBeNull()
    expect(classifyHeightArticle('기능', '법 제60조 높이 심의')).toBeNull()
  })
})

describe('toOrdinanceHeightArticles', () => {
  const articles = [
    {조문여부: 'N', 조내용: '제8장 건축물의 높이'},
    {
      조문여부: 'Y',
      조내용:
        '제35조(일조 등의 확보를 위한 건축물의 높이제한) ① 법 제61조제1항에 따라 높이를 제한한다.',
    },
    {
      조문여부: 'Y',
      조내용:
        '제33조(가로구역별 건축물 높이 제한) 시장이 도시관리를 위하여 법 제60조제2항에 따라 정하는 건축물의 최고높이는 다음과 같다.',
    },
    {조문여부: 'Y', 조내용: '제36조 (건축물의 높이 제한 완화) ① 심의한다.'},
    {조문여부: 'Y', 조내용: '제2조(정의) 이 조례의 용어는 다음과 같다.'},
    {조문여부: 'Y', 조내용: '머리말이 없는 조문'},
  ]

  it('층수·높이 조문만 골라 내용별·조 번호순으로 돌려준다', () => {
    const found = toOrdinanceHeightArticles('서울특별시 건축 조례', articles)
    expect(found.map(({article, topic}) => [article, topic])).toEqual([
      ['제33조', 'STREET_BLOCK'],
      ['제35조', 'SUNLIGHT'],
      ['제36조', 'RELAXATION'],
    ])
  })

  it('조 번호와 제목 사이에 공백이 있어도 읽고, 본문에서 머리말을 뗀다', () => {
    const [relaxation] = toOrdinanceHeightArticles('서울특별시 건축 조례', [
      articles[3],
    ])
    expect(relaxation).toMatchObject({
      source: 'ORDINANCE',
      title: '서울특별시 건축 조례',
      articleTitle: '건축물의 높이 제한 완화',
      text: '① 심의한다.',
    })
  })

  it('장·절 제목(조문여부 N)은 건너뛴다', () => {
    expect(toOrdinanceHeightArticles('조례', [articles[0]])).toEqual([])
  })
})

describe('법령 조문', () => {
  const units = [
    {
      조문번호: '60',
      조문여부: '조문',
      조문제목: '건축물의 높이 제한',
      항: [
        {항번호: '①', 항내용: '① 허가권자는 가로구역을 단위로 한다.'},
        {
          항번호: '②',
          항내용: '② 다음 각 호와 같다.',
          호: [{호내용: '1. 첫째'}, {호내용: '2. 둘째'}],
        },
      ],
    },
    {조문번호: '60', 조문가지번호: '2', 조문여부: '조문', 조문제목: '다른 조'},
    {조문번호: '1', 조문여부: '전문', 조문내용: '제1장 총칙'},
  ]

  it('항·호를 이어 붙인 본문을 만든다', () => {
    expect(lawArticleText(units[0])).toBe(
      '① 허가권자는 가로구역을 단위로 한다.\n② 다음 각 호와 같다.\n1. 첫째\n2. 둘째',
    )
  })

  it('호에 딸린 목도 본문에 넣는다', () => {
    expect(
      lawArticleText({
        항: [
          {
            항내용: '① 다음과 같다.',
            호: [
              {
                호내용: '1. 구역',
                목: [{목내용: '가. 첫째 구역'}, {목내용: '나. 둘째 구역'}],
              },
              {호내용: '2. 그 밖'},
            ],
          },
        ],
      }),
    ).toBe('① 다음과 같다.\n1. 구역\n가. 첫째 구역\n나. 둘째 구역\n2. 그 밖')
  })

  it('항이 없으면 조문내용에서 머리말을 뗀 본문을 쓴다', () => {
    expect(lawArticleText({조문내용: '제82조(높이) 본문이다.'})).toBe(
      '본문이다.',
    )
  })

  it('조 번호가 같은 가지 조는 쓰지 않고 본조를 고른다', () => {
    const article = toLawHeightArticle('LAW', '건축법', units, 60)
    expect(article).toMatchObject({
      source: 'LAW',
      title: '건축법',
      article: '제60조',
      articleTitle: '건축물의 높이 제한',
      topic: 'HEIGHT_FLOOR',
    })
  })

  it('조문이 없으면 null이다', () => {
    expect(toLawHeightArticle('LAW', '건축법', units, 61)).toBeNull()
  })

  it('조문단위가 하나뿐이어서 객체로 와도 읽는다', () => {
    expect(lawArticleUnits({법령: {조문: {조문단위: units[0]}}})).toHaveLength(
      1,
    )
    expect(lawArticleUnits({})).toEqual([])
  })
})

describe('ordinanceJurisdictionCandidates', () => {
  it('시·군·구가 있으면 그것을 먼저, 시·도를 그 다음에 쓴다', () => {
    expect(ordinanceJurisdictionCandidates('경상북도 김천시 평화동')).toEqual([
      '경상북도 김천시',
      '경상북도',
    ])
    expect(ordinanceJurisdictionCandidates('서울특별시 종로구 청운동')).toEqual(
      ['서울특별시 종로구', '서울특별시'],
    )
  })

  it('시·군·구가 없는 주소는 시·도만 쓴다', () => {
    expect(ordinanceJurisdictionCandidates('세종특별자치시 한솔동')).toEqual([
      '세종특별자치시',
    ])
    expect(ordinanceJurisdictionCandidates('')).toEqual([])
  })
})
