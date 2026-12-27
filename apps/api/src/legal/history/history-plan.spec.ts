import {describe, expect, it} from 'vitest'
import type {LegalReviewResponse} from '@archi/types'
import {historyPlan} from './history-plan'

const sample = () => {
  const source = {
    state: '위치확인',
    fragmentId: 1,
    role: '기준',
    editionId: 2,
    contentHash: 'hash',
  }
  const branch = {
    key: '01',
    zone: null,
    use: null,
    evidence: [source, source, {state: '미확인'}],
    relations: [],
    requests: [],
  }
  const path = {
    key: '01/지역미정/용도미정/가',
    reason: '확인',
    nextQuestion: '종류',
  }
  return {
    items: [
      {code: '01', branches: [branch], reason: '확인'},
      {code: '02', branches: [], reason: '확인'},
    ],
    complete: false,
    automaticComparison: false,
    runId: 'run',
    asOf: null,
    pendingPaths: [path, path],
    routes: [],
    supplement: {links: []},
  } as unknown as LegalReviewResponse
}
describe('검토 저장 행 변환', () => {
  it('목록 크기를 따르고 빈 항목과 중복 근거 순서를 보존하되 대기 경로는 한 번만 저장한다', () => {
    const result = sample()
    const copy = structuredClone(result)
    const {findings} = historyPlan(result, 2, 'token', 2)
    expect(findings).toHaveLength(2)
    expect(findings[0].evidence).toHaveLength(1)
    expect(findings[0].evidence[0].route).toHaveLength(2)
    expect(findings[0].frontier).toHaveLength(1)
    expect(findings[1].context).toEqual([2, null, null, null, null])
    expect(result).toEqual(copy)
    expect(() => historyPlan(result, 2, 'token', 3)).toThrow()
  })
  it('추가 경로를 지표별로 구분한다', () => {
    const r = sample()
    r.routes = ['A', 'B', '계획영향', 'BCR', 'FAR', '기타'].map((key) => ({
      ...r.items[0].branches[0],
      key,
    }))
    expect(
      historyPlan(r, 1, 't', 2)
        .findings.slice(2)
        .map((f) => f.code),
    ).toEqual(['01', '01', '13', '건폐율', '용적률', '건폐율', '용적률'])
  })
  it('같은 항목 중복과 해시 누락을 차단한다', () => {
    const r = sample()
    r.items[1].code = '01'
    expect(() => historyPlan(r, 1, 't', 2)).toThrow()
    r.items[1].code = '02'
    r.items[0].branches[0].evidence[0].contentHash = null
    expect(() => historyPlan(r, 1, 't', 2)).toThrow()
  })
})
