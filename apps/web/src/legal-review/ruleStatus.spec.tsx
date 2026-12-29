import type {LegalRuleStatus} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {it, expect} from 'vitest'
import {toReviewRequest} from './reviewRequest'
import {checkedStatus} from './ruleStatus'
import RuleStatusPanel from './RuleStatusPanel'

const input = toReviewRequest({
  jurisdiction: '5670000',
  zones: 'A',
  asOf: '2026-12-26',
})
const status: LegalRuleStatus = {
  status: '보류',
  approved: false,
  automaticComparison: false,
  comparison: null,
  generationId: 1,
  checkedAt: '2026-12-26T00:00:00Z',
  catalog: 'N01-v1',
  reasons: ['건축사 검수 전'],
  nextCheck: '부칙 확인',
  candidates: [
    {
      ruleId: 8,
      sourceId: 2447,
      revision: 3,
      zone: '제1종일반주거지역',
      metric: '건폐율',
      engine: '시험',
      condition: null,
      status: '검수대기',
      grounds: [
        {
          role: '직접',
          path: '별표 27',
          title: '조례',
          serial: '123',
          effective: null,
          digest: '시험지문',
        },
      ],
    },
  ],
  changes: [
    {
      changeKey: '모의',
      title: '조례',
      scope: '전체',
      phase: '시행예정',
      previousSerial: '123',
      serial: '456',
      effective: '2027-01-01',
      epoch: 2,
    },
  ],
}
it('검수 대기 근거와 개정 전후를 구분한다', () => {
  const html = renderToStaticMarkup(
    <RuleStatusPanel status={checkedStatus(status, input, 1, 'N01-v1')} />,
  )
  for (const t of [
    '비교 보류',
    '검수 대기',
    '신청일 미확인',
    '기존 R2447',
    '규칙 8',
    '버전 3',
    '시험지문',
    '개정 전 123',
    '개정 후 456',
    '시행예정',
    '부칙 확인',
  ])
    expect(html).toContain(t)
})
it.each([
  {approved: true},
  {comparison: {value: 60}},
  {automaticComparison: true},
  {status: '승인'},
  {generationId: 2},
  {generationId: null},
  {catalog: '다른 버전'},
  {candidates: [{...status.candidates[0], status: '승인'}]},
])('검수 계약에 어긋난 응답을 폐기한다 %j', (changes) => {
  expect(() =>
    checkedStatus(
      {...status, ...changes} as LegalRuleStatus,
      input,
      1,
      'N01-v1',
    ),
  ).toThrow()
})
it.each([
  {jurisdiction: '5250000'},
  {zones: ['A', 'B']},
  {zones: ['B']},
  {asOf: null},
])('단일 지역 근거를 다른 조건에 사용하지 않는다 %j', (changes) => {
  expect(() =>
    checkedStatus(status, {...input, ...changes}, 1, 'N01-v1'),
  ).toThrow()
})
it('세대 장애는 검수 대기 근거를 비우고 확인 안내만 유지한다', () => {
  const data = checkedStatus(
    {...status, generationId: null, candidates: [], changes: []},
    input,
  )
  const html = renderToStaticMarkup(<RuleStatusPanel status={data} />)
  expect(html).toContain('세대 미확인')
  expect(html).not.toMatch(/R2447|비해당|개정 후 456/)
})
