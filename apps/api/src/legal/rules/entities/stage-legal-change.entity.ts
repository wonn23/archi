import {
  Check,
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerEdition} from '@/legal/ledger/entities/ledger-edition.entity'
import {StageDocument} from './stage-document.entity'

@Entity({
  schema: 'stage',
  name: 'legal_change',
  comment:
    '개정 영향 추적을 위해 이전·신규 문서 및 판본을 연결한 변경 시점의 기록을 보존한다.',
})
@Unique('legal_change_change_key_key', ['changeKey'])
@ForeignKey(() => LedgerEdition, ['previousEdition'], ['id'], {
  name: 'legal_change_previous_edition_fkey',
})
@ForeignKey(() => LedgerEdition, ['edition'], ['id'], {
  name: 'legal_change_edition_fkey',
})
@ForeignKey(() => StageDocument, ['documentId'], ['id'], {
  name: 'legal_change_documentId_fkey',
})
@ForeignKey(() => StageDocument, ['previousDocumentId'], ['id'], {
  name: 'legal_change_previousDocumentId_fkey',
})
@Check(
  'legal_change_check',
  `((num_nonnulls("documentId", "previousDocumentId") = ANY (ARRAY[0, 2])) AND (num_nonnulls(previous_edition, edition) = 2) AND (previous_edition <> edition))`,
)
export class StageLegalChange {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'legal_change_pkey',
    generatedIdentity: 'BY DEFAULT',
    comment: '개정 영향 추적용 변경 기록 ID',
  })
  id: string

  @Column({type: 'date', comment: '새 법규 버전이 시행되는 날짜'})
  effectiveDate: string

  @Column({type: 'jsonb', comment: '이전 버전과 대조한 조문별 변경 내용'})
  changes: unknown

  @Column({type: 'timestamptz', comment: '개정을 최초로 감지한 시각'})
  detectedAt: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '이력에 기록된 개정 알림 시각. 값이 없으면 발송 시각 미기록',
  })
  notifiedAt: Date | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '이력에 기록된 시행 알림 시각. 값이 없으면 발송 시각 미기록',
  })
  effectiveNotifiedAt: Date | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '개정 전 stage.document의 문서 ID',
  })
  previousDocumentId: string | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '개정 후 stage.document의 문서 ID',
  })
  documentId: string | null

  @Column({
    name: 'previous_edition',
    type: 'bigint',
    nullable: true,
    comment: '개정 전 ledger.edition 판본 ID',
  })
  previousEdition: string | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '개정 후 ledger.edition 판본 ID',
  })
  edition: string | null

  @Column({
    name: 'change_key',
    type: 'text',
    comment: '개정 영향과 알림 기록을 같은 변경에 연결하는 고유 키',
  })
  changeKey: string
}
