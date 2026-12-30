import {describe, expect, it} from 'vitest'
import type {CurrentRule} from '@/rule/rule-query.service'
import type {RuleReview} from '@/rule/entities/rule-review.entity'
import type {ProvisionText} from '@/law/entities/provision-text.entity'
import {reviewState} from './review-state'
import {verifyDecision} from './review.service'

const row = {
  rule: {
    id: '1',
    provisionId: '3',
    quote: '60% 이하',
    result: {metric: '건폐율'},
  },
  currentBasisIds: ['2'],
  revision: {result: '변경없음'},
} as CurrentRule
const original = {
  provisionId: '3',
  body: '제1호 60% 이하',
  contentHash: 'abc',
} as ProvisionText
const texts = new Map([['2', original]])
const state = reviewState(row, undefined, texts)
const checked = {status: '확인', token: state.token, version: 1} as RuleReview
const change = {
  status: '확인' as const,
  token: state.token,
  version: 0,
  reason: '',
  checkedBy: '시험',
  requestId: '시험',
}

describe('개별 규칙 검수', () => {
  it('발췌가 유일해도 사람이 확인하기 전에는 초안이다', () => {
    expect(state.status).toBe('초안')
    expect(state.blockedReason).toBeNull()
    expect(() => verifyDecision(state, change)).not.toThrow()
  })
  it.each(['', '60% 초과', '60% 이하 60% 이하'])(
    '누락·불일치·복수 후보를 보류한다 (%s)',
    (body) => {
      const next = reviewState(
        row,
        checked,
        new Map([['2', {...original, body}]]),
      )
      expect(next.status).toBe('재검토필요')
      expect(() =>
        verifyDecision(next, {...change, version: 1, token: next.token}),
      ).toThrow()
    },
  )
  it('관련 조문이 그대로인 다른 조항 개정과 시행 예정만으로 확인을 취소하지 않는다', () => {
    expect(
      reviewState(
        {...row, sourceUrl: 'new', pendingBasisIds: ['9']},
        checked,
        texts,
      ).status,
    ).toBe('확인')
  })
  it('근거 변경 후 낡은 화면의 저장을 거절한다', () => {
    const next = reviewState(
      row,
      checked,
      new Map([['2', {...original, contentHash: 'changed'}]]),
    )
    expect(next.status).toBe('재검토필요')
    expect(() => verifyDecision(next, {...change, version: 1})).toThrow()
  })
  it.each([
    '초안',
    '확인',
    '판단보류',
    '수정필요',
    '폐기',
    '재검토필요',
  ] as const)('상태 %s에서 허용한 전이만 처리한다', (status) => {
    for (const goal of ['초안', '확인', '판단보류', '수정필요'] as const) {
      const run = () =>
        verifyDecision(
          {...state, status},
          {...change, status: goal, reason: '사유'},
        )
      const denied =
        status === '폐기' ||
        goal === status ||
        (goal === '초안' && status !== '확인')
      if (denied) expect(run).toThrow()
      else expect(run).not.toThrow()
    }
  })
})

it('같은 조의 제14호에 제15호의 같은 수치를 연결하면 차단한다', () => {
  const mismatch = {
    ...row,
    rule: {...row.rule, itemKey: '건폐율 제14호', quote: '15. 생산녹지 20%'},
  }
  const source = {...original, body: '14. 보전녹지 20% 15. 생산녹지 20%'}
  expect(
    reviewState(mismatch, undefined, new Map([['2', source]])).blockedReason,
  ).toContain('호 번호')
})

it('별표의 호와 연번은 구분하고 행 번호를 대조한다', () => {
  const sample = {
    ...row,
    rule: {
      ...row.rule,
      itemKey: '제1호 연번 2',
      quote: '2. 제2종 전용주거지역',
    },
  }
  const source = {
    ...original,
    body: '1. 제1종 전용주거지역 2. 제2종 전용주거지역',
  }
  expect(
    reviewState(sample, undefined, new Map([['2', source]])).blockedReason,
  ).toBeNull()
})

it.each([
  ['생산녹지', true],
  ['보전녹지', false],
])('번호를 생략한 발췌의 원문 위치를 확인한다 (%s)', (name, blocked) => {
  const sample = {
    ...row,
    rule: {...row.rule, itemKey: '건폐율 제14호', quote: name + ' 20%'},
  }
  const source = {...original, body: '14. 보전녹지 20% 15. 생산녹지 20%'}
  expect(
    Boolean(
      reviewState(sample, undefined, new Map([['2', source]])).blockedReason,
    ),
  ).toBe(blocked)
})

it.each([
  ['제1호가목', false],
  ['제2호가목', true],
  ['제1호나목', true],
])('별표의 상위 호와 목을 함께 대조한다 (%s)', (itemKey, blocked) => {
  const sample = {...row, rule: {...row.rule, itemKey, quote: '단독주택'}}
  const source = {
    ...original,
    body: '1. 허용 건축물\n 가. 단독주택\n 나. 그 밖의 시설\n2. 조례 위임',
  }
  expect(
    Boolean(
      reviewState(sample, undefined, new Map([['2', source]])).blockedReason,
    ),
  ).toBe(blocked)
})

it('동일 근거의 중복 후보는 대표 관계를 알기 전까지 양쪽 모두 보류한다', () => {
  const duplicate = reviewState(row, checked, texts, true)
  expect(duplicate.status).toBe('재검토필요')
  expect(() => verifyDecision(duplicate, {...change, version: 1})).toThrow(
    '대표 규칙',
  )
})
