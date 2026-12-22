import type {QueryRunner} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {KoreanEnumValues1797880195000} from '@/database/migrations/1797880195000-KoreanEnumValues'

const run = async (direction: 'up' | 'down') => {
  const query = vi.fn(async (sql: string) =>
    // 영문 값이 남았는지 보는 SELECT는 빈 결과로 답한다.
    sql.startsWith('SELECT') ? [] : undefined,
  )
  await new KoreanEnumValues1797880195000()[direction]({
    query,
  } as unknown as QueryRunner)
  return query.mock.calls as unknown as [string, string[]?][]
}

describe('KoreanEnumValues 마이그레이션', () => {
  it('up은 영문 저장값을 한글로 바꾼다', async () => {
    const calls = await run('up')
    const status = calls.find(([sql]) => sql.includes('UPDATE `laws`'))
    expect(status?.[1]).toEqual([
      'HISTORY',
      '연혁',
      'SCHEDULED',
      '시행예정',
      'CURRENT',
      '현행',
    ])
  })

  it('down은 같은 쌍을 반대로 되돌린다', async () => {
    const calls = await run('down')
    const status = calls.find(([sql]) => sql.includes('UPDATE `laws`'))
    expect(status?.[1]).toEqual([
      '연혁',
      'HISTORY',
      '시행예정',
      'SCHEDULED',
      '현행',
      'CURRENT',
    ])
  })

  it('SQL의 자리표시자 수와 값 수가 맞는다', async () => {
    for (const direction of ['up', 'down'] as const) {
      for (const [sql, params = []] of await run(direction)) {
        expect(sql.match(/\?/g)?.length ?? 0).toBe(params.length)
      }
    }
  })

  it('조건식 안의 fact 값(BUILDING_USE)은 건드리지 않고 effect의 제한 항목만 바꾼다', async () => {
    const calls = await run('up')
    const effects = calls.filter(([sql]) => sql.includes('SET `effect`'))
    expect(effects.map(([, params]) => params)).toContainEqual([
      '"NORTH_SETBACK"',
      '"정북일조이격"',
    ])
    expect(JSON.stringify(effects)).not.toContain('BUILDING_USE')
  })

  it('building_ordinance_clause의 검증 상태 기본값도 바꾼다', async () => {
    const up = await run('up')
    const down = await run('down')
    expect(up.at(-1)?.[0]).toContain("SET DEFAULT '초안'")
    expect(down.at(-1)?.[0]).toContain("SET DEFAULT 'DRAFT'")
  })

  it('변환 뒤 영문 값이 남았는지 확인하고, 남았으면 ALTER 전에 오류를 던진다', async () => {
    const query = vi.fn(async (sql: string) =>
      sql.startsWith('SELECT')
        ? sql.includes('`metric`') && sql.includes('building_ordinance_clause')
          ? [{value: 'NEW_METRIC'}]
          : []
        : undefined,
    )
    await expect(
      new KoreanEnumValues1797880195000().up({query} as unknown as QueryRunner),
    ).rejects.toThrow(
      '변환표에 없는 영문 값이 남았습니다: building_ordinance_clause.metric=NEW_METRIC',
    )
    expect(query.mock.calls.some(([sql]) => sql.includes('SET DEFAULT'))).toBe(
      false,
    )
  })

  it('영문 값 확인에서 약어 AI는 제외한다', async () => {
    const calls = await run('up')
    const check = calls.find(([sql]) => sql.startsWith('SELECT'))
    expect(check?.[0]).toContain("<> 'AI'")
  })
})
