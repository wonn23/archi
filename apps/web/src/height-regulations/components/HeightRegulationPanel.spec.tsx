import type {HeightRegulations} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import HeightRegulationPanel from './HeightRegulationPanel'

const renderPanel = (overrides: Partial<HeightRegulations>) =>
  renderToStaticMarkup(
    <HeightRegulationPanel
      data={{
        pnu: '1111111111100010001',
        address: null,
        jurisdiction: null,
        ordinance: null,
        laws: [],
        ordinanceArticles: [],
        collectedClauses: [],
        notes: [],
        failures: [],
        ...overrides,
      }}
    />,
  )

describe('층수·높이 관련 조문의 안내', () => {
  it('조례명과 시행일만 표시하고 원문 링크에는 공포번호를 유지한다', () => {
    const title = '서울특별시 건축 조례'
    const html = renderPanel({
      ordinance: {title, effectiveFrom: '2026-11-12', promulgationNo: '10170'},
      ordinanceArticles: [
        {
          source: 'ORDINANCE',
          title,
          article: '제33조',
          articleTitle: '가로구역별 건축물 높이 제한',
          topic: 'STREET_BLOCK',
          text: '예시 조문',
          matchedBy: ['가로구역'],
          storedAt: null,
        },
      ],
    })
    expect(html).toContain('서울특별시 건축 조례 (2026-11-12 시행)')
    expect(html.replace(/<[^>]+>/g, '')).not.toContain('10170')
    expect(html).toContain('/(10170)/제33조')
  })

  it('서버가 지정한 원문 확인 사유만 한 번 강조하고 나머지 안내의 순서를 유지한다', () => {
    const ordinanceReviewNote = '공포와 시행 순서가 서로 다른 조례입니다.'
    const html = renderPanel({
      notes: ['조문을 찾은 기준', ordinanceReviewNote, '검토에서 제외한 내용'],
      ordinanceReviewNote,
      failures: ['시행령을 불러오지 못했습니다.'],
    })
    const texts = [
      '시행령을 불러오지 못했습니다.',
      '개정 조례 원문 확인 필요',
      ordinanceReviewNote,
      '조문 검색과 검토 범위',
      '조문을 찾은 기준',
      '검토에서 제외한 내용',
    ]
    const positions = texts.map((text) => html.indexOf(text))
    expect(positions).not.toContain(-1)
    expect(positions).toEqual([...positions].sort((a, b) => a - b))
    expect(html.indexOf(ordinanceReviewNote)).toBe(
      html.lastIndexOf(ordinanceReviewNote),
    )
  })

  it('시행 예정 안내만 있으면 경고를 만들지 않는다', () => {
    const html = renderPanel({
      notes: ['시행 예정인 개정본이 있습니다.'],
      failures: [],
    })
    expect(html).toContain('조문 검색과 검토 범위')
    expect(html).toContain('시행 예정인 개정본이 있습니다.')
    expect(html).not.toContain('개정 조례 원문 확인 필요')
  })

  it('일반 안내가 없으면 빈 카드 없이 경고만 표시한다', () => {
    const html = renderPanel({
      notes: [],
      failures: [],
      ordinanceReviewNote: '별도 원문 대조 필요',
    })
    expect(html).toContain('별도 원문 대조 필요')
    expect(html).not.toContain('조문 검색과 검토 범위')
  })
})
