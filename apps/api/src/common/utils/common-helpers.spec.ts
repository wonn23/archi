import {NotFound} from 'fejl'
import {afterEach, describe, expect, it, vi} from 'vitest'
import {nullIfNotFound} from './null-if-not-found'
import {seoulToday} from './seoul-today'

afterEach(() => {
  vi.useRealTimers()
})

describe('seoulToday', () => {
  it('UTC로 전날이어도 한국 날짜를 준다', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-12-22T15:00:00Z'))
    expect(seoulToday()).toBe('2026-12-23')
  })
})

describe('nullIfNotFound', () => {
  it('NotFound만 null로 바꾸고 다른 오류는 그대로 던진다', () => {
    const other = new Error('연결 실패')
    expect(nullIfNotFound(new NotFound('없음'))).toBeNull()
    expect(() => nullIfNotFound(other)).toThrow(other)
  })
})
