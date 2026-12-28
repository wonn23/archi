import type {ReviewItem} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import ReviewItemPanel from './ReviewItemPanel'

const ITEM: ReviewItem = {
  key: 'sample',
  category: '대지및배치',
  title: '예시',
  applicability: '직접판단',
  headline: null,
  conclusions: ['결론 문장'],
  calculation: '100㎡ × 5% = 5㎡',
  legalBasis: [
    {
      authorityLevel: '조례',
      jurisdiction: '예시시',
      sourceTitle: '예시 조례',
      sourceArticle: '제29조제2항',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
      effectiveFrom: '2026-01-01',
      summary: ['대지면적의 5% 이상'],
      sourceText: '① 원문 전체',
      verificationStatus: '원문대조',
    },
  ],
  districtPlan: {inDistrictPlanArea: true, message: '고시를 확인하세요'},
  judgments: [
    {
      question: '어느 쪽인지',
      cases: [
        {label: '가', applicability: '해당', result: '5㎡ 이상'},
        {label: '나', applicability: '해당없음', result: '대상 아님'},
      ],
      reference: '건축법 제54조',
    },
  ],
  reasons: ['사유 문장'],
  notices: ['안내 문장'],
}

describe('ReviewItemPanel', () => {
  it('정해진 순서로 보여 준다', () => {
    const html = renderToStaticMarkup(<ReviewItemPanel item={ITEM} />)
    const positions = [
      '검토 내용',
      '계산식',
      '직접 판단할 것',
      '확인 필요 사유',
      '근거 법령과 조례',
      '>지구단위계획<',
      '>안내<',
    ].map((title) => html.indexOf(title))
    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
  })

  it('초안 규칙으로 낸 결과에만 원문 확인 전이라고 알린다', () => {
    const toHtml = (usesDraftRules: boolean) =>
      renderToStaticMarkup(<ReviewItemPanel item={{...ITEM, usesDraftRules}} />)
    expect(toHtml(true)).toContain('원문 확인 전')
    expect(toHtml(false)).not.toContain('원문 확인 전')
  })

  it('경우별 결과를 모두 보여 주고 고르는 입력을 두지 않는다', () => {
    const html = renderToStaticMarkup(<ReviewItemPanel item={ITEM} />)
    expect(html).toContain('5㎡ 이상')
    expect(html).toContain('대상 아님')
    expect(html).not.toContain('<input')
  })

  it('건물 용도는 지역마다 판정 이유와 긴 대상 목록을 함께 표시한다', () => {
    const label =
      '공연장, 종교집회장, 휴게음식점·제과점(300㎡ 이상), 일반음식점'
    const item: ReviewItem = {
      ...ITEM,
      key: 'building-use',
      judgments: [
        {
          question: '준주거지역에서 어느 경우에 해당하는지',
          cases: [
            {label, applicability: '적합', result: '허용되는 용도입니다.'},
            {
              label: '단란주점',
              applicability: '부적합',
              result: '제한되는 용도입니다.',
            },
          ],
          reference: '시행령 별표 7',
        },
      ],
    }
    const html = renderToStaticMarkup(<ReviewItemPanel item={item} />)
    expect(html).toContain('용도지역별 검토 결과')
    expect(html).toContain('>준주거지역<')
    expect(html).toContain(label)
    expect(html).toContain('단란주점')
    expect(html).toContain('시행령 별표 7')
    expect(html).toContain('제한되는 용도입니다.')
    expect(html.indexOf('허용되는 용도입니다.')).toBeLessThan(
      html.indexOf(label),
    )
  })

  it('조문 본문은 근거 패널로 분리하고 요약과 공식 링크를 보여 준다', () => {
    const html = renderToStaticMarkup(<ReviewItemPanel item={ITEM} />)
    expect(html).not.toContain('원문 전체')
    expect(html).toContain('근거 보기')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('대지면적의 5% 이상')
    expect(html).toContain('ordinSeq=1&amp;joNo=0029')
    expect(html).toContain('예시 조례 제29조 제2항 (법제처, 새 탭)')
    expect(html.match(/source-link/g)).toHaveLength(1)
    expect(html).toContain('시행 2026-01-01')
  })

  it.each(['별표 4', '제34조, 별표 4'])(
    '%s 근거는 별표 링크와 근거 보기 버튼을 함께 둔다',
    (sourceArticle) => {
      const legalBasis = ITEM.legalBasis.map((source) => ({
        ...source,
        sourceArticle,
      }))
      const html = renderToStaticMarkup(
        <ReviewItemPanel item={{...ITEM, legalBasis}} />,
      )
      expect(html).toContain('/api/ordinance-annexes/page?')
      expect(html).toContain('예시 조례 별표 4 (법제처, 새 탭)')
      const combined = sourceArticle.includes('제34조')
      expect(html.match(/source-link/g)).toHaveLength(combined ? 2 : 1)
      if (combined) {
        expect(html).toContain('예시 조례 제34조 (법제처, 새 탭)')
        expect(html).toContain('joNo=0034')
      }
      expect(html).toContain('대지면적의 5% 이상')
      expect(html).toContain('근거 보기')
    },
  )

  it('비어 있는 칸은 제목도 보여 주지 않는다', () => {
    const html = renderToStaticMarkup(
      <ReviewItemPanel
        item={{...ITEM, calculation: null, judgments: [], districtPlan: null}}
      />,
    )
    expect(html).not.toContain('계산식')
    expect(html).not.toContain('직접 판단할 것')
    expect(html).not.toContain('지구단위계획')
  })
})
