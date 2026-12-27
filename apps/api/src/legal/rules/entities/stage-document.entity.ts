import {Column, Entity, ForeignKey, PrimaryColumn, Unique} from 'typeorm'
import {LedgerEdition} from '@/legal/ledger/entities/ledger-edition.entity'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'

@Entity({
  schema: 'stage',
  name: 'document',
  comment: '개정 전후의 업무 문서 ID를 법규 원장의 판본과 대응시킨다.',
})
@Unique('document_edition_key', ['edition'])
@ForeignKey(() => LedgerEdition, ['edition'], ['id'], {
  name: 'document_edition_fkey',
})
@ForeignKey(() => LegalDocument, ['id'], ['id'], {name: 'document_source_fk'})
export class StageDocument {
  @PrimaryColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'document_pkey',
    comment: 'ops.legal_document의 문서 버전 ID',
  })
  id: string

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    comment: '출처에서 부여한 문서 일련번호',
  })
  serial: string | null

  @Column({
    type: 'varchar',
    length: 255,
    collation: 'ko-KR-x-icu',
    nullable: true,
    comment: '개정 대상으로 식별한 법령 또는 조례 이름',
  })
  name: string | null

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '문서에 대응하는 관할 지역',
  })
  area: string | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '연결된 ledger.edition 판본 ID. 판본 미확정 시 비어 있다',
  })
  edition: string | null
}
