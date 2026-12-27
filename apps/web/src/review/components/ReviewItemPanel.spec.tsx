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

  it('경우별 결과를 모두 보여 주고 고르는 입력을 두지 않는다', () => {
    const html = renderToStaticMarkup(<ReviewItemPanel item={ITEM} />)
    expect(html).toContain('5㎡ 이상')
    expect(html).toContain('대상 아님')
    expect(html).not.toContain('<input')
  })

  it('조문 본문은 근거 패널로 분리하고 요약과 공식 링크를 보여 준다', () => {
    const html = renderToStaticMarkup(<ReviewItemPanel item={ITEM} />)
    expect(html).not.toContain('원문 전체')
    expect(html).toContain('근거 보기')
    expect(html).toContain('aria-haspopup="dialog"')
    expect(html).toContain('대지면적의 5% 이상')
    expect(html).toContain('ordinSeq=1')
    expect(html).toContain('시행 2026-01-01')
  })

  it.each(['별표 4', '제34조, 별표 4'])(
    '%s 근거는 별표 링크만 두고 근거 보기 버튼을 두지 않는다',
    (sourceArticle) => {
      const legalBasis = ITEM.legalBasis.map((source) => ({
        ...source,
        sourceArticle,
      }))
      const html = renderToStaticMarkup(
        <ReviewItemPanel item={{...ITEM, legalBasis}} />,
      )
      expect(html).toContain('/api/ordinance-annexes/page?')
      expect(html).toContain('대지면적의 5% 이상')
      expect(html).not.toContain('근거 보기')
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
