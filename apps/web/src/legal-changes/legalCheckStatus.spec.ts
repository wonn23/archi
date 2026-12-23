import type {LegalCheck} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {legalCheckWarnings, toSeoulDateTime} from './legalCheckStatus'

const FINISHED_AT = '2026-12-23T19:01:00.000Z'
const NOW = Date.parse('2026-12-24T03:00:00.000Z')
const HOUR = 60 * 60 * 1000

const check = (overrides: Partial<LegalCheck> = {}): LegalCheck => ({
  startedAt: '2026-12-23T19:00:00.000Z',
  finishedAt: FINISHED_AT,
  checkedCount: 162,
  newVersionCount: 0,
  failures: [],
  ...overrides,
})

describe('legalCheckWarnings', () => {
  it('하루 안에 모두 확인했으면 사유가 없다', () => {
    const status = {
      lastCheck: check(),
      lastFinishedAt: FINISHED_AT,
      slackFailure: null,
    }
    expect(legalCheckWarnings(status, NOW)).toEqual([])
  })

  it('26시간이 넘었으면 알린다', () => {
    const status = {
      lastCheck: check(),
      lastFinishedAt: FINISHED_AT,
      slackFailure: null,
    }
    const finished = Date.parse(FINISHED_AT)
    expect(legalCheckWarnings(status, finished + 26 * HOUR)).toEqual([])
    expect(legalCheckWarnings(status, finished + 27 * HOUR)).toHaveLength(1)
  })

  it('실패가 있거나 중간에 멈췄거나 확인한 적이 없으면 알린다', () => {
    const failures = [{target: '김천시 도시계획 조례', reason: 'Error'}]
    expect(
      legalCheckWarnings(
        {
          lastCheck: check({failures}),
          lastFinishedAt: FINISHED_AT,
          slackFailure: null,
        },
        NOW,
      ),
    ).toEqual(['확인하지 못한 법령·조례가 1건 있습니다.'])
    expect(
      legalCheckWarnings(
        {
          lastCheck: check({finishedAt: null, failures}),
          lastFinishedAt: FINISHED_AT,
          slackFailure: null,
        },
        NOW,
      ),
    ).toHaveLength(2)
    expect(
      legalCheckWarnings(
        {lastCheck: null, lastFinishedAt: null, slackFailure: null},
        NOW,
      ),
    ).toHaveLength(1)
  })

  it('마지막 슬랙 전송이 실패했으면 알린다', () => {
    const status = {
      lastCheck: check(),
      lastFinishedAt: FINISHED_AT,
      slackFailure: 'SlackResponseError(404)',
    }
    expect(legalCheckWarnings(status, NOW)).toEqual([
      '마지막 슬랙 알림을 보내지 못했습니다. SlackResponseError(404)',
    ])
  })
})

it('일시를 한국 시간으로 적는다', () => {
  expect(toSeoulDateTime(FINISHED_AT)).toBe('2026. 12. 24. 04:01')
})
