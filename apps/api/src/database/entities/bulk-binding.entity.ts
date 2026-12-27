import {Check, Column, Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {BulkAttempt} from './bulk-attempt.entity'
import {BulkPlan} from './bulk-plan.entity'
import {LedgerArtifact} from '@/legal/ledger/entities/ledger-artifact.entity'
import {LedgerCrawl} from '@/legal/ledger/entities/ledger-crawl.entity'
import {LedgerEdition} from '@/legal/ledger/entities/ledger-edition.entity'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'

@Entity({
  schema: 'bulk',
  name: 'binding',
  comment:
    '이관 계획의 각 위치를 실제 원장 자료 한 건 또는 격리 사유와 연결한다.',
})
@Check(
  'binding_check',
  `
CASE
    WHEN (issue IS NULL) THEN (num_nonnulls(crawl, edition, fragment, artifact) = 1)
    ELSE ((length(issue) > 0) AND (num_nonnulls(crawl, edition, fragment, artifact) = 0))
END`,
)
@ForeignKey(() => BulkPlan, ['slot'], ['id'], {
  name: 'binding_slot_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => BulkAttempt, ['attempt'], ['id'], {
  name: 'binding_attempt_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerCrawl, ['crawl'], ['id'], {
  name: 'binding_crawl_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerEdition, ['edition'], ['id'], {
  name: 'binding_edition_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerFragment, ['fragment'], ['id'], {
  name: 'binding_fragment_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerArtifact, ['artifact'], ['id'], {
  name: 'binding_artifact_fkey',
  onDelete: 'RESTRICT',
})
@Index('binding_attempt', ['attempt'])
export class BulkBinding {
  @PrimaryColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'binding_pkey',
    comment: '대상 위치를 지정한 bulk.plan 행 ID',
  })
  slot: string

  @Column({type: 'bigint', comment: '이 대응을 만든 bulk.attempt 실행 ID'})
  attempt: string

  @Column({type: 'bigint', nullable: true, comment: '이관한 수집 회차 ID'})
  crawl: string | null

  @Column({type: 'bigint', nullable: true, comment: '이관한 법규 판본 ID'})
  edition: string | null

  @Column({type: 'bigint', nullable: true, comment: '이관한 조문 조각 ID'})
  fragment: string | null

  @Column({type: 'bigint', nullable: true, comment: '이관한 원본 파일 ID'})
  artifact: string | null

  @Column({
    type: 'text',
    nullable: true,
    comment: '대응을 만들지 못한 사유. 정상 대응이면 비어 있다',
  })
  issue: string | null
}
