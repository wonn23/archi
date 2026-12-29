import type {RuleSetDetail} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {App} from 'antd'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import RuleSetReview from './components/RuleSetReview'
import RuleSetsPage from './RuleSetsPage'
import {filterRuleSets} from './ruleSetFilters'

const draft: RuleSetDetail = {
  id: '10',
  type: '대지안의공지',
  jurisdiction: '예시도 예시시',
  status: '초안',
  ruleCount: 35,
  sourceTitles: ['예시시 건축 조례'],
  checkedBy: null,
  checkedAt: null,
  note: null,
  basis: [
    {id: '1', sourceTitle: '예시시 건축 조례', article: '별표 4', text: '원문'},
  ],
  rules: [],
}
const checked: RuleSetDetail = {
  ...draft,
  id: '11',
  type: '공개공지',
  status: '확인',
  checkedBy: '홍길동',
  checkedAt: '2026-12-29T02:00:00.000Z',
}

const wrap = (children: React.ReactNode, client = new QueryClient()) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <App>{children}</App>
    </QueryClientProvider>,
  )

describe('규칙 확인', () => {
  it('종류·지자체·상태로 거른다', () => {
    const all = [draft, checked]
    expect(filterRuleSets(all, {status: ['확인']})).toEqual([checked])
    expect(filterRuleSets(all, {type: ['공개공지'], status: ['초안']})).toEqual(
      [],
    )
  })

  it('목록에 확인한 사람과 시각, 확인한 묶음 수를 보여 준다', () => {
    const client = new QueryClient()
    client.setQueryData(['rule-sets'], [draft, checked])
    const html = wrap(<RuleSetsPage />, client)
    expect(html).toContain('확인 1개')
    expect(html).toContain('홍길동')
    expect(html).toContain('2026. 12. 29. 11:00')
  })

  it('초안이면 확인, 확인이면 되돌리는 버튼을 주고 이름이 없으면 누를 수 없다', () => {
    const html = wrap(<RuleSetReview ruleSet={draft} />)
    expect(html).toContain('원문과 대조함 · 35건 모두 확인')
    expect(html).toMatch(/<button[^>]*disabled/)
    expect(html).toContain('표시하지 않은 규칙 35건')
    expect(wrap(<RuleSetReview ruleSet={checked} />)).toContain(
      '초안으로 되돌리기',
    )
  })
})
