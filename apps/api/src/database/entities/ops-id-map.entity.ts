import {
  Check,
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {LedgerEdition} from '@/legal/ledger/entities/ledger-edition.entity'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {OpsBatch} from './ops-batch.entity'

@Entity({
  schema: 'ops',
  name: 'id_map',
  comment:
    '표본 이관에서 기존 문서·조문·규칙의 각 위치를 새 판본 또는 조문과 연결한다.',
})
@Check(
  'id_map_check',
  `(((status = '대응'::text) AND (source_digest IS NOT NULL) AND (num_nonnulls(edition_id, fragment_id) = 1)) OR ((status = '격리'::text) AND (reason IS NOT NULL) AND (num_nonnulls(edition_id, fragment_id) = 0)))`,
)
@Check(
  'id_map_check1',
  `((status <> '대응'::text) OR ((legacy_table = 'legal_document'::text) = (edition_id IS NOT NULL)))`,
)
@ForeignKey(() => OpsBatch, ['batchId'], ['id'], {
  name: 'id_map_batch_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerEdition, ['editionId'], ['id'], {
  name: 'id_map_edition_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'id_map_fragment_id_fkey',
  onDelete: 'RESTRICT',
})
@Index('mapped_once', ['legacyTable', 'legacyId', 'locator', 'parser'], {
  unique: true,
  where: "(status = '대응'::text)",
})
@Index('map_by_batch', ['batchId'])
export class OpsIdMap {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'id_map_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '표본 이관 대응 기록 ID',
  })
  id: string

  @Column({
    name: 'batch_id',
    type: 'bigint',
    comment: '대응 결과를 만든 ops.batch 실행 ID',
  })
  batchId: string

  @Column({
    name: 'legacy_table',
    type: 'text',
    comment: '이관 전 자료가 저장된 테이블 이름',
  })
  legacyTable: string

  @Column({
    name: 'legacy_id',
    type: 'bigint',
    comment: '이관 전 테이블의 행 ID',
  })
  legacyId: string

  @Column({
    type: 'text',
    comment: '같은 원본 행에서 본문·별표 행 등을 구분하는 위치',
  })
  locator: string

  @Column({type: 'text', comment: '대응 관계를 추출한 파서 버전'})
  parser: string

  @Column({
    name: 'source_digest',
    type: 'text',
    nullable: true,
    comment: '이관 당시 원본 값의 검증 지문',
  })
  sourceDigest: string | null

  @Column({type: 'text', comment: '새 원장에 대응했는지 또는 격리했는지 표시'})
  status: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '대응이 불가능한 경우의 격리 사유',
  })
  reason: string | null

  @Column({
    name: 'edition_id',
    type: 'bigint',
    nullable: true,
    comment: '원본 문서와 대응하는 ledger.edition 판본 ID',
  })
  editionId: string | null

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    nullable: true,
    comment: '조문이나 규칙의 근거와 대응하는 ledger.fragment 조각 ID',
  })
  fragmentId: string | null
}
