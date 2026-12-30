import {ConflictException, ForbiddenException} from '@nestjs/common'
import type {DataSource} from 'typeorm'
import {afterEach, describe, expect, it, vi} from 'vitest'
import type {RuleQueryService} from '@/rule/rule-query.service'
import {RuleSetsService} from '@/rule/rule-sets/rule-sets.service'
import {reviewEnabled} from './review-state'
import {ReviewService} from './review.service'

const key = 'k'.repeat(32)

describe('개별 검수 설정', () => {
  afterEach(() => vi.unstubAllEnvs())

  it.each(['production', 'development'])(
    '%s에서 설정과 32바이트 이상의 키가 모두 있을 때만 켠다',
    (NODE_ENV) => {
      const enabled = (values: NodeJS.ProcessEnv) =>
        reviewEnabled({NODE_ENV, ...values})
      expect(enabled({RULE_REVIEW_ENABLED: 'true', RULE_REVIEW_KEY: key})).toBe(
        true,
      )
      expect(enabled({RULE_REVIEW_ENABLED: 'true'})).toBe(false)
      expect(
        enabled({RULE_REVIEW_ENABLED: 'true', RULE_REVIEW_KEY: key.slice(1)}),
      ).toBe(false)
      expect(
        enabled({RULE_REVIEW_ENABLED: 'false', RULE_REVIEW_KEY: key}),
      ).toBe(false)
      expect(enabled({RULE_REVIEW_KEY: key})).toBe(false)
    },
  )

  it('켜면 키 없이 묶음 상태를 바꾸거나 이력을 볼 수 없다', async () => {
    vi.stubEnv('RULE_REVIEW_ENABLED', 'true')
    vi.stubEnv('RULE_REVIEW_KEY', key)
    const db = {
      manager: {find: vi.fn().mockResolvedValue([])},
      getRepository: vi.fn(),
    }
    const sets = new RuleSetsService(
      db as unknown as DataSource,
      {} as RuleQueryService,
    )
    const change = {status: '확인', checkedBy: '홍길동'} as const
    await expect(sets.changeStatus('1', change)).rejects.toThrow(
      ConflictException,
    )
    expect(db.getRepository).not.toHaveBeenCalled()
    const reviews = new ReviewService(db as unknown as DataSource)
    await expect(reviews.history('1')).rejects.toThrow(ForbiddenException)
    await expect(reviews.history('1', 'x'.repeat(32))).rejects.toThrow(
      ForbiddenException,
    )
    await expect(reviews.history('1', key)).resolves.toEqual([])
  })
})
