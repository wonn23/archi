import {expect, it} from 'vitest'
import {direct, validateSnapshot, type Selection} from './transition'

const query: Selection = {
  jurisdiction: '5670000',
  phase: 'revised',
  topic: '건폐율',
  feature: 'search',
}
const snapshot = {
  ...query,
  version: 'S6-A-v2',
  supported: true,
  route: '신규',
  asOf: '2030-01-02',
  legacyAsOf: '2029-12-31',
  generationId: 2,
  collector: '신규',
  pending: 0,
  holds: 1,
  stale: true,
  automaticComparison: false,
  comparison: null,
  reason: '기존 경로 정정 미반영',
  directUrl: direct,
  evidence: ['본문', '별표'].map((path, i) => ({
    title: '시험 조례',
    serial: '2110201',
    path,
    fragmentId: i + 1,
  })),
}

it('정정 시 두 경로의 관측일을 각각 유지하고 빈 날짜를 다른 경로 값으로 채우지 않는다', () => {
  for (const data of [
    snapshot,
    {...snapshot, asOf: null},
    {...snapshot, legacyAsOf: null},
  ]) {
    expect(validateSnapshot(data, query)).toBe(data)
  }
})
it('복귀한 기존 경로에 다른 기준일이 섞이면 표시를 차단한다', () => {
  const restored = {...query, phase: 'restored'} as const
  const data = {
    ...snapshot,
    ...restored,
    route: '기존',
    generationId: null,
    evidence: snapshot.evidence.map((item) => ({...item, fragmentId: null})),
  }
  expect(() => validateSnapshot(data, restored)).toThrow()
  expect(
    validateSnapshot({...data, asOf: data.legacyAsOf}, restored).asOf,
  ).toBe(data.legacyAsOf)
})
it('이전 계약, 잘못된 관측일, 미승인 비교와 다른 시점의 응답을 거부한다', () => {
  for (const patch of [
    {version: 'S6-A-v1'},
    {legacyAsOf: '2030-02-30'},
    {comparison: 1},
    {automaticComparison: true},
    {phase: 'live'},
  ] as const)
    expect(() => validateSnapshot({...snapshot, ...patch}, query)).toThrow()
})
