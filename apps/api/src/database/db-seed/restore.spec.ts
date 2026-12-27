import {describe, expect, it} from 'vitest'
import {CLEAR_SQL, isCurrentSeed, keepToc, SCHEMAS} from './restore'

const line = (text: string) => `215; 1259 16500 ${text} cw1_owner`

describe('시드로 DB 채우기', () => {
  it('확장 설명만 빼고 모두 넣는다', () => {
    const kept = [
      'SCHEMA - stage',
      'TABLE stage setback_rule',
      'TABLE DATA ops migrations',
    ].map(line)
    const skipped = ['COMMENT - EXTENSION btree_gist'].map(line)
    expect(keepToc([...skipped, ...kept].join('\n'))).toBe(kept.join('\n'))
  })
  it('없앤 api 스키마가 든 예전 시드를 가려낸다', () => {
    expect(isCurrentSeed({'ops.legal_document': 1})).toBe(true)
    expect(
      isCurrentSeed({'ops.legal_document': 1, 'api.legal_document': 1}),
    ).toBe(false)
  })
  it('예전 구조인 public의 표와 모든 스키마를 비운다', () => {
    expect(CLEAR_SQL).toContain("schemaname='public'")
    for (const name of SCHEMAS)
      expect(CLEAR_SQL).toContain(`DROP SCHEMA IF EXISTS ${name} CASCADE;`)
  })
})
