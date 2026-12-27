import {Column, Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {LedgerFinding} from './ledger-finding.entity'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'

@Entity({
  schema: 'ledger',
  name: 'evidence',
  comment: '개별 검토 결과에 인용한 조문과 해당 근거를 찾은 경로를 기록한다.',
})
@ForeignKey(() => LedgerFinding, ['findingId'], ['id'], {
  name: 'evidence_finding_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'evidence_fragment_id_fkey',
})
@Index('history_fragment', ['fragmentId'])
export class LedgerEvidence {
  @PrimaryColumn({
    name: 'finding_id',
    type: 'bigint',
    primaryKeyConstraintName: 'evidence_pkey',
    comment: '근거를 인용한 검토 결과 ID',
  })
  findingId: string

  @PrimaryColumn({
    name: 'fragment_id',
    type: 'bigint',
    primaryKeyConstraintName: 'evidence_pkey',
    comment: '검토 당시 인용한 조문 조각 ID',
  })
  fragmentId: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'evidence_pkey',
    comment: '판단에서 이 근거가 수행하는 역할',
  })
  role: string

  @Column({type: 'jsonb', comment: '인용 근거까지 이어진 탐색 경로'})
  route: unknown
}
