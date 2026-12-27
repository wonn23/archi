import type {LawSummary} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {readSearchState} from '@/legal-search/legalSearchParams'
import LegalSearchPanel from './LegalSearchPanel'

const LAW: LawSummary = {
  lawSerialNo: '123',
  name: '예시 건축법',
  kindName: '법률',
  status: '시행예정',
  ministryName: '담당 부처',
  revisionType: '일부개정',
  promulgationNo: '1',
  promulgationDate: '2025-06-01',
  effectiveDate: '2026-01-01',
  sourceUrl: 'https://www.law.go.kr/LSW/lsInfoP.do?lsiSeq=123',
}

const renderSearch = (
  search: string,
  items: LawSummary[] = [],
  totalCount = items.length,
) => {
  const client = new QueryClient()
  if (search) {
    client.setQueryDefaults(['laws'], {initialData: {items, totalCount}})
  }
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <LegalSearchPanel
        state={readSearchState(
          new URLSearchParams(`source=provider&${search}`),
        )}
        onChange={() => {}}
      />
    </QueryClientProvider>,
  )
}

describe('공통 법규 검색', () => {
  it('조회 전에는 이름·본문 선택, 추천어와 세 가지 자료 구분을 제공한다', () => {
    const html = renderSearch('')
    for (const text of [
      '검색 범위',
      '이름',
      '본문',
      '법규 검색어',
      '건폐율',
      '부설주차장',
      '일조',
      '법령',
      '자치법규',
      '법령해석례',
    ]) {
      expect(html).toContain(text)
    }
    expect(html).not.toContain('검색 결과가 없습니다')
    expect(html).not.toContain('0건')
  })

  it('검색 조건과 건수, 시행예정 표시와 원문 주소를 함께 보여 준다', () => {
    const html = renderSearch('q=건폐율&scope=body&upcoming=1', [LAW])
    for (const text of [
      '‘건폐율’',
      '본문 검색',
      '1건',
      LAW.name,
      '>시행예정<',
      '시행 2026-01-01',
      LAW.sourceUrl,
      '공식 원문',
    ]) {
      expect(html).toContain(text)
    }
  })

  it('이름 검색 결과가 없을 때만 본문에서 다시 찾도록 안내한다', () => {
    const name = renderSearch('q=일조')
    expect(name).toContain('0건')
    expect(name).toContain('본문에서 찾기')
    const body = renderSearch('q=일조&scope=body')
    expect(body).toContain('검색 결과가 없습니다')
    expect(body).not.toContain('본문에서 찾기')
  })

  it('공유받은 페이지에 결과가 남아 있지 않으면 첫 페이지로 안내한다', () => {
    const html = renderSearch('q=건축법&page=3', [], 5)
    expect(html).toContain('5건')
    expect(html).toContain('첫 페이지로 이동')
    expect(html).not.toContain('본문에서 찾기')
  })
})
