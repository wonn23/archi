import type {RuleRow, RuleSetDetail} from '@archi/types'
import {QueryClient, QueryClientProvider} from '@tanstack/react-query'
import {MemoryRouter, Route, Routes} from 'react-router'
import {App} from 'antd'
import {renderToStaticMarkup} from 'react-dom/server'
import {describe, expect, it} from 'vitest'
import {ApiError} from '@/lib/api'
import {editionOf, makeRequest, reviewEntries, runReviews} from './reviewBatch'
import {groupSources, filterSources} from './sourceGroups'
import RuleSetBundleReview from './components/RuleSetBundleReview'
import RuleSetReview from './components/RuleSetReview'
import RuleSetDetailPage from './RuleSetDetailPage'
import RuleSetsPage from './RuleSetsPage'
import {
  progressText,
  reviewMatches,
  numericCandidates,
} from './individualReview'
import {filterRuleSets, RULE_TYPE_LABELS} from './ruleSetFilters'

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

const row: RuleRow = {
  id: '1',
  ruleSetId: '10',
  jurisdiction: '예시도 예시시',
  authorityLevel: '조례',
  category: '건축선',
  uses: ['공장', '창고시설'],
  excludedUses: [],
  zones: [],
  excludedZones: ['준공업지역'],
  conditions: ['해당 용도 바닥면적 합계 500㎡ 이상'],
  values: ['3m 이상', '건축물의 각 부분까지'],
  notes: ['출입구가 있는 면에만 적용'],
  sourceTitle: '예시시 건축 조례',
  sourceArticle: '별표 4',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1',
  sourceText: '가. 공장 3미터 이상',
  promulgationNo: '1234',
  effectiveFrom: '2025-12-26',
  effectiveTo: null,
  verificationStatus: '초안',
  revisionNote: null,
  review: {
    status: '초안',
    version: 0,
    token: 'token',
    checkedBy: null,
    checkedAt: null,
    reason: null,
    basisIds: ['1'],
    blockedReason: null,
  },
}

const reviewCounts = {
  초안: 0,
  확인: 41,
  수정필요: 1,
  판단보류: 0,
  재검토필요: 0,
  폐기: 0,
}
const wrap = (children: React.ReactNode, client = new QueryClient()) =>
  renderToStaticMarkup(
    <QueryClientProvider client={client}>
      <App>{children}</App>
    </QueryClientProvider>,
  )

describe('규칙 검수', () => {
  it('종류·지자체·상태로 거른다', () => {
    const all = [draft, checked]
    expect(filterRuleSets(all, {status: ['확인']})).toEqual([checked])
    expect(filterRuleSets(all, {type: ['공개공지'], status: ['초안']})).toEqual(
      [],
    )
  })

  it('개별 검수가 꺼지면 목록에 확인한 묶음 수와 사람, 시각을 보여 준다', () => {
    const client = new QueryClient()
    client.setQueryData(['rule-sets'], [draft, checked])
    const html = wrap(
      <MemoryRouter>
        <RuleSetsPage />
      </MemoryRouter>,
      client,
    )
    expect(html).toContain('href="/admin/rule-sets/10?source=')
    expect(html).not.toContain('aria-haspopup="dialog"')
    expect(html).toContain('확인 1개')
    expect(html).not.toContain('개별')
    expect(html).toContain('홍길동')
    expect(html).toContain('2026. 12. 29. 11:00')
  })

  it('묶음 확인은 초안이면 확인, 확인이면 되돌리는 버튼을 주고 이름이 없으면 누를 수 없다', () => {
    const html = wrap(<RuleSetBundleReview ruleSet={draft} />)
    expect(html).toContain('원문과 대조함 · 35건 모두 확인')
    expect(html).toMatch(/<button[^>]*disabled/)
    expect(html).toContain('표시하지 않은 규칙 35건')
    expect(wrap(<RuleSetBundleReview ruleSet={checked} />)).toContain(
      '초안으로 되돌리기',
    )
  })

  it('상세 페이지는 개별 검수가 꺼졌을 때만 묶음 전체 확인을 준다', () => {
    const page = (ruleSet: RuleSetDetail) => {
      const client = new QueryClient()
      client.setQueryData(['rule-sets', ruleSet.id], ruleSet)
      return wrap(
        <MemoryRouter initialEntries={[`/${ruleSet.id}`]}>
          <Routes>
            <Route path='/:id' element={<RuleSetDetailPage />} />
          </Routes>
        </MemoryRouter>,
        client,
      )
    }
    const off = page(draft)
    expect(off).toContain('35건 모두 확인')
    expect(off).not.toContain('검수 키')
    const on = page({...draft, reviewCounts})
    expect(on).toContain('검수 키')
    expect(on).not.toContain('모두 확인')
  })

  it('개별 검수 화면은 검수 자료가 없으면 처리를 허용하지 않는다', () => {
    const html = wrap(<RuleSetReview ruleSet={draft} />)
    expect(html).not.toContain('모두 확인')
    expect(html).toContain('표시하지 않은 규칙 35건')
    expect(wrap(<RuleSetReview ruleSet={checked} />)).not.toContain(
      '초안으로 되돌리기',
    )
  })
  it.each(Object.keys(RULE_TYPE_LABELS) as RuleSetDetail['type'][])(
    '%s 한 건의 규칙과 근거를 대조한다',
    (type) => {
      const html = wrap(
        <RuleSetReview
          ruleSet={{
            ...draft,
            type,
            rules: [row],
            ruleCount: 1,
            reviewCounts: {...reviewCounts, 초안: 1, 확인: 0, 수정필요: 0},
          }}
        />,
      )
      expect(html).toContain('선택 0건 승인')
      expect(html).toContain('원문 일치 선택')
      expect(html).toContain('수정 필요')
      expect(html).toContain('검수 키')
      expect(html).toContain('3m 이상')
      expect(html).toContain('가. 공장')
      expect(html).not.toContain('모두 확인')
    },
  )
  it.each(Object.keys(RULE_TYPE_LABELS) as RuleSetDetail['type'][])(
    '%s 판본 변경 또는 발췌 누락이면 확인을 제한한다',
    (type) => {
      for (const data of [
        {...row, sourceText: ''},
        {...row, revisionNote: '현행 판본 변경'},
      ]) {
        const html = wrap(
          <RuleSetReview ruleSet={{...draft, type, rules: [data]}} />,
        )
        expect(html).toContain('일치 처리 제한')
        expect(html).toMatch(
          /<input[^>]*disabled[^>]*type="checkbox"|<input[^>]*type="checkbox"[^>]*disabled/,
        )
      }
    },
  )
  it('현재 검수 대상만 분모로 사용하고 상태별로 찾는다', () => {
    const set = {...draft, reviewCounts, ruleCount: 42}
    expect(progressText(set)).toContain('41/42건 (97.6%)')
    expect(
      progressText({
        ...set,
        reviewCounts: {...reviewCounts, 확인: 0, 수정필요: 0, 폐기: 42},
      }),
    ).toContain('대상 없음')
    expect(filterRuleSets([set], {status: ['수정필요']})).toEqual([set])
    expect(filterRuleSets([set], {status: ['초안']})).toEqual([])
    expect(reviewMatches(row, '준공업 지역', '초안')).toBe(true)
  })
  it('비교 연산자와 단위를 남기고 수치 후보를 구분한다', () => {
    expect(numericCandidates('1,500 ㎡ 이상 또는 15% 초과')).toEqual([
      '1,500 ㎡ 이상',
      '15% 초과',
    ])
  })
})

describe('조례 단위 선택 승인', () => {
  const entries = reviewEntries([
    {
      ...draft,
      rules: Array.from({length: 42}, (_, i) => ({
        ...row,
        id: String(i + 1),
        sourceText: i === 41 ? '' : row.sourceText,
      })),
    },
  ])
  it('42건 중 원문이 없는 1건은 승인 요청에서 제외한다', async () => {
    const allowed = entries.filter(({canApprove}) => canApprove)
    const requests = new Map<string, string>()
    const result = await runReviews(
      allowed,
      async (entry) => {
        makeRequest(entry, '확인', '검수자', '', requests)
      },
      () => {},
    )
    expect(result.saved.size).toBe(41)
    expect(requests.size).toBe(41)
    expect(() =>
      makeRequest(entries[41], '확인', '검수자', '', requests),
    ).toThrow()
  })
  it('동일 조례와 판본만 묶고 규칙이 갱신되면 기존 선택을 무효화한다', () => {
    expect(editionOf({...row, ruleSetId: '20'})).toBe(editionOf(row))
    expect(editionOf({...row, promulgationNo: '1235'})).not.toBe(editionOf(row))
    const [changed] = reviewEntries([
      {...draft, rules: [{...row, review: {...row.review!, version: 1}}]},
    ])
    expect(changed.key).not.toBe(entries[0].key)
  })
  it('판본 충돌은 분리하고 인증 실패 후에는 남은 요청을 보내지 않는다', async () => {
    const result = await runReviews(
      entries.slice(0, 4),
      async (entry) => {
        const conflict = entry === entries[1]
        const denied = entry === entries[2]
        if (conflict) throw new ApiError('변경', undefined, 409)
        if (denied) throw new ApiError('권한', undefined, 403)
      },
      () => {},
    )
    expect([...result.saved]).toEqual([entries[0].key])
    expect([...result.conflicts]).toEqual([entries[1].key])
    expect(result.failures).toHaveLength(2)
    expect(result.remaining).toBe(1)
  })
  it('통신이 끊긴 요청을 재시도할 때 같은 요청 번호를 사용한다', async () => {
    const requests = new Map<string, string>()
    const send = () => makeRequest(entries[0], '확인', '검수자', '', requests)
    const first = send()
    const result = await runReviews(
      entries.slice(0, 3),
      async () => {
        throw new TypeError('연결 끊김')
      },
      () => {},
    )
    expect(result.remaining).toBe(2)
    expect(send().change.requestId).toBe(first.change.requestId)
  })
})

describe('조례 단위 목록', () => {
  const title = row.sourceTitle
  const other = '예시시 도시계획 조례'
  const shared = {
    ...draft,
    id: '12',
    type: '높이제한' as const,
    sourceTitles: [title, other],
    ruleCount: 2,
    reviewCounts,
  }
  const rules = [
    {...row, id: '2', ruleSetId: '12'},
    {
      ...row,
      id: '3',
      ruleSetId: '12',
      sourceTitle: other,
      review: {...row.review!, status: '확인' as const},
    },
  ]
  it('같은 관할과 원문명은 한 행에 모으고 복수 근거의 규칙은 소속별로 한 번만 센다', () => {
    const groups = groupSources(
      [draft, checked, shared, {...draft, id: '13', jurisdiction: '다른 시'}],
      rules,
    )
    expect(groups).toHaveLength(3)
    const [group] = filterSources(groups, {type: ['높이제한']}, '예시시건축')
    expect(group.parts.map((item) => item.ruleCount)).toEqual([35, 35, 1])
    expect(group.parts[2].reviewCounts?.초안).toBe(1)
    expect(
      filterSources(groups, {type: ['높이제한'], status: ['확인']}, '').map(
        (item) => item.title,
      ),
    ).toEqual([other])
  })
  it('소속이 확인되지 않은 규칙을 양쪽에 더하지 않는다', () => {
    const groups = groupSources([shared], [])
    expect(groups).toHaveLength(1)
    expect(groups[0].unresolved).toBe(true)
  })
  it('같은 상세 주소에서도 클릭한 조례의 규칙만 표시한다', () => {
    const client = new QueryClient()
    client.setQueryData(['rule-sets'], [shared])
    client.setQueryData(['rule-sets', '12'], {...shared, rules})
    const html = wrap(
      <MemoryRouter
        initialEntries={['/12?source=' + encodeURIComponent(other)]}
      >
        <Routes>
          <Route path='/:id' element={<RuleSetDetailPage />} />
        </Routes>
      </MemoryRouter>,
      client,
    )
    expect(html).toContain(other)
    expect(html).toContain('규칙 3')
    expect(html).not.toContain('규칙 2')
  })
})
