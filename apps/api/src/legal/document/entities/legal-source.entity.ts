import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LegalDocument, type LegalDocumentKind} from './legal-document.entity'

@Entity({
  name: 'legal_source',
  comment:
    '법령·자치법규 하나를 버전과 관계없이 한 행으로 두고, 개정을 언제 확인했는지 관리한다.',
})
@Unique('legal_source_key_uq', ['kind', 'sourceId'])
export class LegalSource {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    comment: '법 하나의 내부 ID. 개정돼도 바뀌지 않는다',
  })
  id: string

  @Column({length: 8, comment: '구분(법령, 자치법규)'})
  kind: LegalDocumentKind

  @Column({length: 16, comment: '법령ID 또는 자치법규ID(예: 009294)'})
  sourceId: string

  @Column({
    length: 255,
    collation: 'ko-KR-x-icu',
    comment: '지금 쓰는 이름. 버전마다의 이름은 legal_document에 있다',
  })
  name: string

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '지금의 지자체기관명(예: 경기도 수원시). 법령이면 null',
  })
  localGovernment: string | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '개정을 마지막으로 확인한 일시. null이면 한 번도 확인하지 않았다',
  })
  lastCheckedAt: Date | null

  @Column({
    type: 'text',
    nullable: true,
    comment:
      '마지막 확인이 실패한 이유. 성공했으면 null. 인증키가 든 URL은 남기지 않는다',
  })
  lastFailure: string | null

  @OneToMany(() => LegalDocument, ({legalSource}) => legalSource)
  documents: LegalDocument[]

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
