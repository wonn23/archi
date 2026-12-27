import {Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerFinding} from './ledger-finding.entity'

@Entity({
  schema: 'ledger',
  name: 'frontier',
  comment:
    '중단한 근거 탐색을 이어가기 위해 방문한 위치와 남은 작업을 저장한다.',
})
@ForeignKey(() => LedgerFinding, ['findingId'], ['id'], {
  name: 'frontier_finding_id_fkey',
})
export class LedgerFrontier {
  @PrimaryColumn({
    name: 'finding_id',
    type: 'bigint',
    primaryKeyConstraintName: 'frontier_pkey',
    comment: '탐색을 진행한 검토 결과 ID',
  })
  findingId: string

  @PrimaryColumn({
    name: 'visit_key',
    type: 'jsonb',
    primaryKeyConstraintName: 'frontier_pkey',
    comment: '이미 방문한 근거와 조건을 구분하는 키',
  })
  visitKey: unknown

  @Column({type: 'jsonb', comment: '다음에 처리할 탐색 대상과 진행 정보'})
  pending: unknown

  @Column({type: 'text', comment: '해당 탐색 위치의 처리 상태'})
  state: string

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '진행 정보를 마지막으로 갱신한 시각',
  })
  updated: Date
}
