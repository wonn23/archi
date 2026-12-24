import type {VersionChange} from '@/legal/change/utils/version-diff'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'

@Entity({name: 'legal_change'})
export class LegalChange {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({
    type: 'bigint',
    comment: '바로 앞에 시행된 버전(legal_document.id)',
  })
  previousDocumentId: string

  @ManyToOne(() => LegalDocument, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'previousDocumentId',
    foreignKeyConstraintName: 'legal_change_previous_document_fk',
  })
  previousDocument: LegalDocument

  @Index('legal_change_document_uq', {unique: true})
  @Column({
    type: 'bigint',
    comment: '새 버전(legal_document.id). 새 버전마다 한 행만 있다',
  })
  documentId: string

  @ManyToOne(() => LegalDocument, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'documentId',
    foreignKeyConstraintName: 'legal_change_document_fk',
  })
  document: LegalDocument

  @Column({type: 'date', comment: '새 버전의 시행일'})
  effectiveDate: string

  @Column({
    type: 'jsonb',
    comment:
      '바뀐 조문([{path, kind: 추가·수정·삭제, previousProvisionId, provisionId}]). 부칙만 바뀌었으면 빈 배열',
  })
  changes: VersionChange[]

  @CreateDateColumn({type: 'timestamptz', comment: '발견 일시'})
  detectedAt: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment:
      '슬랙으로 알린 일시. null이면 아직 알리지 않았다. 처음 확인할 때 이미 저장돼 있던 버전은 알린 것으로 적는다',
  })
  notifiedAt: Date | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment:
      '시행일이 된 뒤 다시 알린 일시. 처음 알린 날이 이미 시행일 이후면 notifiedAt과 함께 적는다',
  })
  effectiveNotifiedAt: Date | null
}
