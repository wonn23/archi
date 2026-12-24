import type {RegulationLimits, RegulationLimitStatus} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {toDesignRatio} from './designRatio'

const limits = (
  status: RegulationLimitStatus,
  maxAreaSqm: string | null,
  siteAreaSqm: string | null = '1000',
) =>
  ({
    siteAreaSqm,
    metrics: [{metric: '건폐율', status, maxAreaSqm, zones: []}],
  }) as unknown as RegulationLimits

describe('toDesignRatio', () => {
  it('상한 면적과 같으면 적합, 조금이라도 넘으면 부적합이다', () => {
    const data = limits('CONFIRMED', '600')
    expect(toDesignRatio(data, '건폐율', 600)).toMatchObject({
      verdict: '적합',
      percent: 60,
    })
    expect(toDesignRatio(data, '건폐율', 600.0001).verdict).toBe('부적합')
  })

  it('한도가 확정되지 않았으면 상한 면적이 있어도 확인필요로 둔다', () => {
    expect(
      toDesignRatio(limits('NEEDS_REVIEW', '600'), '건폐율', 700),
    ).toMatchObject({verdict: '확인필요', percent: 70})
  })

  it('대지면적을 모르면 비율을 비우고 확인필요로 둔다', () => {
    expect(
      toDesignRatio(limits('CONFIRMED', null, null), '건폐율', 700),
    ).toMatchObject({verdict: '확인필요', percent: null})
  })
})
