import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'

@Entity({
  schema: 'stage',
  name: 'match',
  comment:
    '분야별 원천 규칙에 대응하는 법적 근거를 찾고 단일 후보로 확인된 조문만 연결한다.',
})
@Check('match_check', `((fragment_id IS NOT NULL) = (candidates = 1))`)
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'match_fragment_id_fkey',
})
export class StageMatch {
  @PrimaryColumn({
    name: 'source_table',
    type: 'text',
    primaryKeyConstraintName: 'match_pkey',
    comment: '규칙을 읽은 원천 테이블 이름',
  })
  sourceTable: string

  @PrimaryColumn({
    name: 'source_id',
    type: 'bigint',
    primaryKeyConstraintName: 'match_pkey',
    comment: '원천 테이블의 규칙 행 ID',
  })
  sourceId: string

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    nullable: true,
    comment:
      '후보가 하나일 때 연결한 ledger.fragment ID. 없거나 여러 개면 비어 있다',
  })
  fragmentId: string | null

  @Column({type: 'integer', comment: '근거 조건과 일치한 조문 후보 수'})
  candidates: number

  @Column({type: 'text', comment: '연결 또는 보류 사유'})
  reason: string
}
