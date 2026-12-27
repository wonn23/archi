import {afterEach, describe, it, expect, vi} from 'vitest'
import axios from 'axios'
import type {
  LegalReviewResponse,
  ReviewBranch,
  ReviewEvidence,
} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {requestReview} from './review.queries'
import {toReviewRequest} from './reviewRequest'
import ReviewResults from './ReviewResults'

const item: ReviewEvidence = {
  title: '자료',
  path: '제1조',
  ref: 'R',
  role: '필수',
  state: '위치확인',
  fragmentId: null,
  unitId: null,
  editionId: null,
  contentHash: null,
  excerpt: '인용 금지',
  serial: null,
  effective: null,
  jurisdiction: null,
  reason: '원문 누락',
  needed: '당시 판본',
  nextQuestion: '어떤 판본인가요?',
  url: 'https://www.law.go.kr/',
}
const branch: ReviewBranch = {
  key: 'BCR',
  zone: 'A',
  use: null,
  status: '미완료',
  row: null,
  ruleId: null,
  evidence: [item],
  relations: [
    {id: '1', src: 'A', target: 'B', kind: '인용', state: '순환', note: '중단'},
  ],
  requests: [],
}
const data: LegalReviewResponse = {
  runId: 'T',
  previousRunId: null,
  changeReason: null,
  version: 'v1',
  catalog: '시험',
  knownAt: '',
  sourceKnownAt: '',
  generationId: 1,
  asOf: null,
  jurisdiction: null,
  complete: false,
  automaticComparison: false,
  registrationComplete: true,
  directOnly: false,
  items: Array.from({length: 14}, (_, i) => ({
    code: String(i + 1).padStart(2, '0'),
    version: 1,
    label: '분야',
    support: '후보',
    applicability: '미확인',
    verdict: '보류',
    inputs: [],
    question: '질문',
    reason: '선정',
    nextCheck: '기관 확인',
    branches: [],
  })),
  routes: [branch],
  questions: [],
  unknownBranches: [],
  unknownInputs: [],
  impacted: [],
  pendingPaths: [{key: 'R', reason: '노드 한도', nextQuestion: '재확인'}],
  progress: {visited: 1, confirmed: 0, unresolved: 1, remaining: 1},
}
const render = (changes: Partial<LegalReviewResponse> = {}) =>
  renderToStaticMarkup(<ReviewResults data={{...data, ...changes}} />)
afterEach(() => {
  vi.restoreAllMocks()
})
describe('신축 근거 탐색', () => {
  it('미정 조건과 신청일을 채워 넣지 않는다', () => {
    const req = toReviewRequest({asOf: '2026-12-26', zones: ' , ', uses: ''})
    expect(req).toMatchObject({
      eventDate: null,
      jurisdiction: null,
      zones: null,
      uses: null,
      parcel: null,
    })
    expect(req).not.toHaveProperty('query')
  })
  it('용도별 분기와 면적 0을 유지한다', () =>
    expect(
      toReviewRequest({zones: 'A,B', uses: '상가, 주택,상가', sharedM2: 0}),
    ).toMatchObject({zones: ['A', 'B'], uses: ['상가', '주택'], sharedM2: 0}))
  it('변경 사유는 이전 실행과 함께 전송한다', () =>
    expect(toReviewRequest({changeReason: '판본 대조'}, 'R1')).toMatchObject({
      previousRunId: 'R1',
      changeReason: '판본 대조',
    }))
  it('등록과 검토 완료를 분리하고 한도와 순환을 보인다', () => {
    const html = render()
    for (const text of [
      '14/14',
      '검토 미완료',
      '노드 한도',
      '순환',
      '기관 확인',
      '원문 누락',
      '재확인',
    ])
      expect(html).toContain(text)
    for (const text of ['비해당', '인용 금지', '공식 원문'])
      expect(html).not.toContain(text)
  })
  it('중복 항목으로 등록을 완료하지 않는다', () =>
    expect(render({items: [...data.items.slice(1), data.items[1]]})).toContain(
      '등록 미완료',
    ))
  it('지원 밖은 직접 검색으로 한정한다', () =>
    expect(render({directOnly: true})).toContain('직접 검색만 지원합니다'))
  it.each([
    {complete: true},
    {automaticComparison: true},
    {jurisdiction: '5670000'},
    {items: [{applicability: '비해당'}]},
  ])('잘못된 응답을 거부한다 %j', async (changes) => {
    vi.spyOn(axios, 'post').mockResolvedValue({data: {...data, ...changes}})
    await expect(
      requestReview(toReviewRequest({}), new AbortController().signal),
    ).rejects.toThrow('탐색 응답')
  })
})
