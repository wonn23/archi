import {describe, expect, it} from 'vitest'
import {
  applicabilityStatus,
  limitStatus,
  needsAttention,
  queryStatus,
  statusTone,
  verdictStatus,
} from './reviewStatus'

describe('검토 상태 표시', () => {
  it('적합과 일반 상한 기준 충족만 녹색으로 표시한다', () => {
    expect(
      Object.keys(statusTone).filter(
        (label) => statusTone[label as keyof typeof statusTone] === 'success',
      ),
    ).toEqual(['적합', '일반 상한 기준 충족'])
    expect(needsAttention('일반 상한 기준 충족')).toBe(false)
    expect(needsAttention('일반 상한 기준 초과')).toBe(true)
    expect(limitStatus.한도산출).toBe('한도 산출')
    expect(applicabilityStatus.해당).toBe('해당')
    expect(verdictStatus.COMPLIANT).toBe('적합')
  })
  it('입력 대기, 조회 중, 빈 조회 결과를 해당 없음과 구분한다', () => {
    const idle = {isError: false, isLoading: false, data: undefined}
    expect(queryStatus(idle)).toBe('조회 대기')
    expect(queryStatus(idle, ['건물 높이'])).toBe('입력 필요')
    expect(queryStatus({...idle, isLoading: true})).toBe('조회 중')
    expect(queryStatus({...idle, data: []})).toBe('조회 성공')
    expect(applicabilityStatus.해당없음).toBe('해당 없음')
  })
  it('이전 응답이 남아 있어도 실패 상태가 우선한다', () => {
    expect(
      queryStatus({isError: true, isLoading: false, data: {}}, [], '적합'),
    ).toBe('조회 실패')
  })
  it('미확정 상태와 부적합을 추가 확인에 포함한다', () => {
    for (const state of [
      limitStatus.직접판단,
      limitStatus.확인필요,
      verdictStatus.NEEDS_REVIEW,
      verdictStatus.NON_COMPLIANT,
      applicabilityStatus.직접판단,
    ])
      expect(needsAttention(state)).toBe(true)
    expect(needsAttention('입력 필요')).toBe(true)
    expect(needsAttention('조회 실패')).toBe(true)
    expect(needsAttention('한도 산출')).toBe(false)
    expect(needsAttention('해당 없음')).toBe(false)
  })
})
