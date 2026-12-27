import {describe, expect, it} from 'vitest'
import {keepToc} from './cutover'

const line = (text: string) => `215; 1259 16500 ${text} cw1_ddl`
const skipped = [
  'SCHEMA - ops',
  'SCHEMA - search',
  'VIEW search titles',
  'FK CONSTRAINT stage document document_source_fk',
  'FK CONSTRAINT stage regulation_limit_rule regulation_source_fk',
].map(line)
const kept = [
  'SCHEMA - stage',
  'VIEW search projection',
  'ACL search TABLE titles',
  'FK CONSTRAINT stage document document_edition_fkey',
].map(line)

describe('운영에 복원할 항목', () => {
  it('운영과 id가 다른 개발 문서를 가리키는 항목만 뺀다', () => {
    expect(keepToc([...skipped, ...kept].join('\n'))).toBe(kept.join('\n'))
  })
  it('빼야 할 항목이 없으면 개발 DB 구조가 바뀐 것이므로 멈춘다', () => {
    expect(() => keepToc([...skipped.slice(2), ...kept].join('\n'))).toThrow(
      '구조가 예상과 다릅니다',
    )
  })
})
