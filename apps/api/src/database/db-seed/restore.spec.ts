import {describe, expect, it} from 'vitest'
import {CLEAR_SQL, keepToc, SCHEMAS} from './restore'

const line = (text: string) => `215; 1259 16500 ${text} cw1_owner`

describe('시드로 DB 채우기', () => {
  it('개발 전용 계정의 권한과 확장 설명만 빼고 모두 넣는다', () => {
    const kept = [
      'SCHEMA - api',
      'VIEW api setback_rule',
      'ACL stage TABLE setback_rule',
      'TABLE DATA ops migrations',
    ].map(line)
    const skipped = [
      'COMMENT - EXTENSION btree_gist',
      'ACL - SCHEMA api',
      'ACL api TABLE legal_document',
      'ACL ops SEQUENCE migrations_id_seq',
    ].map(line)
    expect(keepToc([...skipped, ...kept].join('\n'))).toBe(kept.join('\n'))
  })
  it('예전 구조인 public의 표와 모든 스키마를 비운다', () => {
    expect(CLEAR_SQL).toContain("schemaname='public'")
    for (const name of SCHEMAS)
      expect(CLEAR_SQL).toContain(`DROP SCHEMA IF EXISTS ${name} CASCADE;`)
  })
})
