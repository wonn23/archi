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
  it.each([
    [
      'public.change_check.constraint.status_ck',
      "CHECK (status IN ('대기', '교체함'))",
      "CHECK ((status = ANY (ARRAY['대기'::text, '교체함'::text])))",
    ],
    [
      'public.change_check.constraint.target_ck',
      'CHECK ((a IS NULL) <> (b IS NULL))',
      'CHECK (((a IS NULL) <> (b IS NULL)))',
    ],
    [
      'public.change_check.index.target_uq',
      "UNIQUE btree (a, b) WHERE a IS NOT NULL AND status = '대기'",
      "UNIQUE btree (a, b) WHERE ((a IS NOT NULL) AND (status = '대기'::text))",
    ],
    [
      'public.chat.column.embedding',
      'vector(1024)|required||',
      'public.vector(1024)|required||',
    ],
    [
      'public.law.column.id',
      'bigint|required||identity',
      'bigint|required||BY DEFAULT',
    ],
  ])('PostgreSQL이 바꿔 적은 표기를 같게 본다 (%s)', (key, entity, actual) => {
    expect(
      compareDefinitions([{key, value: entity}], [{key, value: actual}]),
    ).toEqual([])
  })
  it.each([
    ["CHECK (a IN ('가', '나'))", "CHECK ((a = ANY (ARRAY['가'::text])))"],
    ['CHECK (a AND (b OR c))', 'CHECK (((a AND b) OR c))'],
    ['CHECK ((a + b) * c > 0)', 'CHECK (((a + (b * c)) > 0))'],
    ["CHECK (a = '(가)')", "CHECK ((a = '가'::text))"],
  ])('조건의 뜻이 다르면 찾는다 (%s)', (entity, actual) => {
    const key = 'public.change_check.constraint.some_ck'
    expect(
      compareDefinitions([{key, value: entity}], [{key, value: actual}]),
    ).toHaveLength(1)
  })
  it('자동 번호의 방식이 다르면 찾는다', () => {
    const key = 'public.law.column.id'
    expect(
      compareDefinitions(
        [{key, value: 'bigint|required||identity'}],
        [{key, value: 'bigint|required||ALWAYS'}],
      ),
    ).toHaveLength(1)
  })
  it('인덱스의 WHERE 조건이 다르면 찾는다', () => {
    const key = 'public.change_check.index.some_uq'
    expect(
      compareDefinitions(
        [{key, value: "btree (a) WHERE status = '대기'"}],
        [{key, value: "btree (a) WHERE (status = '교체함'::text)"}],
      ),
    ).toHaveLength(1)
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
