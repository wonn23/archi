import {describe, expect, it} from 'vitest'
import {compareDefinitions} from './check-entities'

const column = {
  key: 'ledger.review.column.id',
  value: 'uuid|required||gen_random_uuid()',
}
const fk = {
  key: 'ledger.fragment.constraint.fragment_edition_id_work_id_fkey',
  value:
    'FOREIGN KEY (edition_id, work_id) REFERENCES ledger.edition(id, work_id) ON DELETE RESTRICT',
}

describe('개발 DB 엔티티 대조', () => {
  it('행 순서와 PostgreSQL 상수의 형 표시가 달라도 같은 정의로 본다', () => {
    const row = {
      key: 'ops.legal_sync_run.column.failures',
      value: "jsonb|required||'[]'",
    }
    expect(
      compareDefinitions(
        [row, fk],
        [fk, {...row, value: row.value + '::jsonb'}],
      ),
    ).toEqual([])
  })
  it('엔티티와 DB 중 한쪽에만 있는 항목을 모두 보고한다', () => {
    expect(compareDefinitions([column], [fk])).toHaveLength(2)
  })
  it.each([
    'uuid|nullable||gen_random_uuid()',
    'text|required||gen_random_uuid()',
    'uuid|required||',
  ])('열 정의 차이를 찾는다 (%s)', (value) => {
    expect(compareDefinitions([column], [{...column, value}])).toHaveLength(1)
  })
  it('복합 외래 키의 열 순서와 삭제 방식을 구분한다', () => {
    for (const value of [
      fk.value.replace('edition_id, work_id', 'work_id, edition_id'),
      fk.value.replace('RESTRICT', 'CASCADE'),
    ]) {
      expect(compareDefinitions([fk], [{...fk, value}])).toHaveLength(1)
    }
  })
})
