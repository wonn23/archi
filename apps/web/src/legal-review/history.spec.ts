import {afterEach, expect, it, vi} from 'vitest'
import axios from 'axios'
import type {HistorySnapshot, ReviewEvidence} from '@archi/types'
import {
  checkSnapshot,
  historyRequest,
  evidenceSheet,
  historyError,
} from './history'
import {scheduleText, supplementSheets} from './supplement'
import {toReviewRequest} from './reviewRequest'

const runId = '10000000-0000-4000-8000-000000000001'
const input = toReviewRequest({})
const ground: ReviewEvidence = {
  role: '조건',
  ref: '시험',
  state: '미확인',
  path: '제1조',
  serial: null,
  effective: null,
  title: null,
  fragmentId: null,
  editionId: null,
  unitId: null,
  contentHash: '원문',
  excerpt: null,
  url: null,
  jurisdiction: null,
  reason: '자료 부족',
  needed: '원문',
  nextQuestion: '시행일 확인',
}
const common = {
  runId,
  knownAt: '2026-12-26T00:00:00Z',
  asOf: null,
  generationId: 1,
  catalog: '시험',
}
const record: HistorySnapshot = {
  ...common,
  input,
  projectKey: null,
  temporaryKey: null,
  expiresAt: null,
  createdAt: common.knownAt,
  catalogHash: '가',
  engine: '시험',
  inputDigest: '나',
  versions: {},
  holdDigest: '다',
  holdCount: 2,
  state: '저장완료',
  step: 2,
  resumable: false,
  result: {
    ...common,
    previousRunId: null,
    changeReason: null,
    sourceKnownAt: common.knownAt,
    version: '1',
    jurisdiction: null,
    registrationComplete: false,
    complete: false,
    directOnly: false,
    items: [],
    routes: [
      {
        key: 'A',
        zone: null,
        use: null,
        status: '미확인',
        row: null,
        ruleId: null,
        evidence: [ground],
        requests: [],
        relations: [],
      },
    ],
    questions: [],
    unknownBranches: [],
    unknownInputs: [],
    impacted: [],
    pendingPaths: [],
    progress: {visited: 1, confirmed: 0, remaining: 0, unresolved: 1},
    automaticComparison: false,
  },
}
const row = {runId, topic: '추가 경로', branch: '["A",null,null]', ground}
const signal = new AbortController().signal
afterEach(() => {
  vi.restoreAllMocks()
})
it('다른 실행과 세대, 잘못된 저장 상태를 거부한다', () => {
  expect(() => checkSnapshot(record, '다른 실행')).toThrow()
  expect(() => checkSnapshot({...record, generationId: 2})).toThrow()
  expect(() => checkSnapshot({...record, result: null})).toThrow()
})
it('근거의 누락과 판본 변경, 행 ID 변경을 차단한다', () => {
  expect(evidenceSheet(record, {runId, rows: [row]})).toHaveProperty(
    'data.length',
    2,
  )
  for (const rows of [
    [],
    [{...row, runId: '다른 실행'}],
    [{...row, ground: {...ground, serial: '변경'}}],
  ])
    expect(() => evidenceSheet(record, {runId, rows})).toThrow()
})
it('재개 불가 상태는 요청하지 않는다', async () => {
  const post = vi.spyOn(axios, 'post')
  await expect(
    historyRequest({kind: 'resume', record}, signal),
  ).rejects.toThrow()
  expect(post).not.toHaveBeenCalled()
})
it('탐색 한도만 변경하며 다른 입력 지문을 거부한다', async () => {
  const post = vi
    .spyOn(axios, 'post')
    .mockResolvedValue({data: {...record, inputDigest: '변경'}})
  await expect(
    historyRequest(
      {
        kind: 'resume',
        record: {...record, state: '중단', step: 1, resumable: true},
        budget: 10,
      },
      signal,
    ),
  ).rejects.toThrow()
  expect(post).toHaveBeenCalledWith(
    '/api/legal/history/' + runId + '/resume',
    {input: {...input, nodeBudget: 10}, projectKey: null},
    expect.objectContaining({signal}),
  )
})
it('재검토가 원본 ID를 반환하면 거부한다', async () => {
  vi.spyOn(axios, 'post').mockResolvedValue({
    data: {
      ...record,
      state: '시작',
      input: {...input, previousRunId: runId},
      result: null,
    },
  })
  await expect(
    historyRequest(
      {kind: 'start', body: {input: {...input, previousRunId: runId}}},
      signal,
    ),
  ).rejects.toThrow()
})
it('보관 기한과 권한 오류를 구분한다', () => {
  expect(historyError({isAxiosError: true, response: {status: 410}})).toContain(
    '기한',
  )
  expect(historyError({isAxiosError: true, response: {status: 403}})).toContain(
    '권한',
  )
})

const supplement: import('@archi/types').ReviewSupplement = {
  freshness: {
    enabled: false,
    generationId: 1,
    schedule: '격리',
    publishedAt: null,
    scopes: [],
  },
  checks: [
    {
      topic: '도로',
      condition: '폭 미상',
      reason: '미확인',
      question: '도면이 있나요?',
      status: '보류',
      refs: [ground.ref],
    },
  ],
  links: [],
  modelNotice: null,
}
const v2 = {
  ...record,
  engine: 'S5-A-v2',
  result: {...record.result!, supplement},
}
it('조건 미입력, 아니요, 0과 각 호 중첩을 구분한다', () => {
  const stairCases = ['해당', '비해당', '미확인', '미확인', '해당'] as const
  const draft = {
    roadWidthM: 0,
    refugeFloor: false,
    walkingDistanceM: 29.99,
    stairCases: [...stairCases],
  }
  expect(toReviewRequest(draft)).toMatchObject(draft)
  expect(toReviewRequest({})).not.toHaveProperty('roadWidthM')
})
it('이전 이력에는 현재 정보를 덧붙이지 않는다', () => {
  expect(
    checkSnapshot({...record, engine: 'S5-A-v1'}).result?.supplement,
  ).toBeUndefined()
  expect(() => checkSnapshot({...v2, engine: 'S5-A-v1'})).toThrow()
  expect(() => checkSnapshot({...record, engine: 'S5-A-v2'})).toThrow()
})
it('현재 세대와 섞인 기록, 다른 근거를 가리키는 질문 및 판본을 차단한다', () => {
  for (const patch of [
    {freshness: {...supplement.freshness, generationId: 2}},
    {checks: [{...supplement.checks[0], refs: ['없는 키']}]},
    {
      links: [
        {
          previous: ground,
          current: {...ground, serial: '다른 판본'},
          relation: '대조후보' as const,
          reason: '시험',
        },
      ],
    },
  ])
    expect(() =>
      checkSnapshot({
        ...v2,
        result: {...v2.result, supplement: {...supplement, ...patch}},
      }),
    ).toThrow()
})
it('같은 실행 ID여도 질문·안내·갱신 상태가 바뀌면 출력을 막는다', () => {
  expect(() =>
    evidenceSheet(v2, {runId, rows: [row], supplement}),
  ).not.toThrow()
  for (const changed of [
    undefined,
    {...supplement, checks: []},
    {...supplement, modelNotice: '축소'},
    {...supplement, freshness: {...supplement.freshness, enabled: true}},
  ])
    expect(() =>
      evidenceSheet(v2, {runId, rows: [row], supplement: changed}),
    ).toThrow()
})

it.each([
  [true, '', undefined, '일정 미등록'],
  [false, '   ', undefined, '일정 미등록'],
  [true, '이전 문자열', false, '일정 미등록'],
  [true, '   ', true, '일정 미등록'],
  [false, '매일 04시', true, '매일 04시'],
  [true, '매일 05시', undefined, '매일 05시'],
] as const)(
  '실행 설정 %s와 주기 %s, 등록 %s를 구분한다',
  (enabled, schedule, scheduleRegistered, expected) => {
    const freshness = {
      ...supplement.freshness,
      enabled,
      schedule,
      scheduleRegistered,
    }
    expect(scheduleText(freshness)).toBe(expected)
    const sheets = supplementSheets({
      ...v2,
      result: {...v2.result, supplement: {...supplement, freshness}},
    })
    expect(sheets.at(-1)).toMatchObject({sheet: '당시 갱신'})
    expect(JSON.stringify(sheets.at(-1))).toContain(expected)
  },
)
const pending = {
  id: '시험→후속 미확보',
  src: '시험',
  target: '후속 미확보',
  kind: '이동',
  note: '후속 미확보 · 승계 보류',
  state: '미완료' as const,
}
const path = {
  key: '판본관계/지역미정/용도미정/' + pending.id,
  reason: pending.note,
  nextQuestion: '부칙 확인',
}
const updated = {...supplement, pendingLinks: [pending]}
const v3 = {
  ...record,
  engine: 'S5-A-v3',
  result: {...v2.result, supplement: updated, pendingPaths: [path]},
}
it('확인된 원문과 미완료 후보·경로를 별도 시트로 보존한다', () => {
  expect(() =>
    evidenceSheet(v3, {runId, rows: [row], supplement: updated}),
  ).not.toThrow()
  expect(
    supplementSheets(v3)
      .slice(-2)
      .map((s) => s.sheet),
  ).toEqual(['미완료 판본 관계', '미해결 경로'])
  expect(JSON.stringify(supplementSheets(v3))).toContain(path.nextQuestion)
  expect(() => evidenceSheet(v3, {runId, rows: [row], supplement})).toThrow()
})
it('가짜 식별자와 사유 유실 및 후보가 없는 경로를 거부한다', () => {
  for (const result of [
    {...v3.result, pendingPaths: []},
    {...v3.result, pendingPaths: [{...path, reason: '바뀜'}]},
    {...v3.result, supplement: {...updated, pendingLinks: []}},
    {
      ...v3.result,
      supplement: {...updated, pendingLinks: [{...pending, target: 'P0'}]},
    },
  ])
    expect(() => checkSnapshot({...v3, result})).toThrow()
})

it('층 용도의 공백과 괄호를 보존하고 공백만 있는 값은 미확인으로 보낸다', () => {
  for (const floorUse of [
    ' 공동 주택（아파트） ',
    ' 공 연 장 ',
    '문화 및 집회시설',
  ]) {
    expect(toReviewRequest({floorUse}).floorUse).toBe(floorUse)
  }
  expect(toReviewRequest({floorUse: '  '}).floorUse).toBeNull()
})

it('v4 저장 결과의 추가 자료 누락을 차단하고 v3 기록은 그대로 읽는다', () => {
  const current = {...v3, engine: 'S5-A-v4'}
  expect(checkSnapshot(current)).toBe(current)
  expect(() =>
    checkSnapshot({
      ...current,
      result: {...current.result, supplement: undefined},
    }),
  ).toThrow()
  expect(checkSnapshot(v3)).toBe(v3)
})
