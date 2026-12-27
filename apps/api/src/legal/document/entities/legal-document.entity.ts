import type {EnforcementStatus} from '@/legal/document/utils/enforcement-status'
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  Unique,
  UpdateDateColumn,
} from 'typeorm'
import {LegalProvision} from './legal-provision.entity'
import {LegalSource} from './legal-source.entity'

export type LegalDocumentKind = '법령' | '자치법규'

@Entity({
  name: 'legal_document',
  comment:
    '법제처에서 받은 법령·자치법규를 시행 버전별로 저장하고 본문 수집 상태를 관리한다.',
})
@Unique('legal_document_version_uq', ['kind', 'serialNo', 'effectiveDate'])
@Index('legal_document_source_idx', ['kind', 'sourceId', 'effectiveDate'])
@Index('legal_document_effective_date_idx', ['kind', 'effectiveDate'])
@Index('legal_document_ordinance_serial_no_uq', ['serialNo'], {
  unique: true,
  where: `((kind)::text = '자치법규'::text)`,
})
@Check(
  'legal_document_kind_ck',
  `((((kind)::text = '법령'::text) AND (ministry IS NOT NULL) AND ("localGovernment" IS NULL)) OR (((kind)::text = '자치법규'::text) AND ("localGovernment" IS NOT NULL) AND (ministry IS NULL)))`,
)
export class LegalDocument {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'PK_950166ad59d051a80cad8337c76',
    comment:
      '법규의 특정 시행 버전을 가리키는 내부 문서 ID. 법제처 일련번호와 구분한다',
  })
  id: string

  @Column({length: 8, comment: '구분(법령, 자치법규)'})
  kind: LegalDocumentKind

  @Column({
    length: 16,
    comment:
      '법령ID 또는 자치법규ID. 같은 법령·자치법규의 모든 버전이 공유한다(예: 009294)',
  })
  sourceId: string

  // 구분과 법령ID가 legal_source의 유니크 키라 따로 외래키 컬럼을 두지 않는다
  @ManyToOne(() => LegalSource, ({documents}) => documents, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn([
    {
      name: 'kind',
      referencedColumnName: 'kind',
      foreignKeyConstraintName: 'legal_document_source_fk',
    },
    {
      name: 'sourceId',
      referencedColumnName: 'sourceId',
      foreignKeyConstraintName: 'legal_document_source_fk',
    },
  ])
  legalSource: LegalSource

  @Column({
    length: 16,
    comment:
      '법령일련번호 또는 자치법규일련번호(MST). 버전마다 다르다. 법령은 시행일이 나뉘면 같은 번호가 여러 행이다',
  })
  serialNo: string

  // DB 기본 정렬 규칙은 한글을 가나다순으로 정렬하지 못한다
  @Column({
    length: 255,
    collation: 'ko-KR-x-icu',
    comment: '법령명 또는 자치법규명',
  })
  name: string

  @Column({
    length: 32,
    comment: '법령구분명(법률, 대통령령 등) 또는 자치법규종류(조례, 규칙 등)',
  })
  documentType: string

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '지자체기관명(예: 경기도 수원시). 법령이면 null',
  })
  localGovernment: string | null

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '소관부처명. 공동 소관이면 쉼표로 이어진다. 자치법규면 null',
  })
  ministry: string | null

  @Column({type: 'date', comment: '공포일자'})
  promulgationDate: string

  @Column({
    length: 16,
    comment: '공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638)',
  })
  promulgationNo: string

  @Column({
    type: 'date',
    comment:
      '시행일자. 시행 중인 버전은 이 값으로 고른다. 시행일을 모르는 옛 자치법규는 9999-12-31',
  })
  effectiveDate: string

  @Column({
    length: 16,
    comment: '제개정구분명(제정, 일부개정, 전부개정, 타법개정, 폐지 등)',
  })
  revisionType: string

  @Column({
    length: 512,
    comment: '법제처 상세링크 경로. 인증키(OC)는 빼고 저장한다',
  })
  sourceUrl: string

  @Column({
    length: 16,
    comment:
      '시행 상태(시행예정, 시행중, 시행종료). 법제처 용어로는 시행예정, 현행, 연혁이다. 시행일로 계산해 저장할 때와 매일 0시(한국 시간)에 고친다. 기준일이 오늘이 아닌 검토는 이 값이 아니라 시행일자로 버전을 고른다',
  })
  lawStatus: EnforcementStatus

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '법령약칭명. 자치법규면 null',
  })
  abbreviation: string | null

  @Column({
    type: 'jsonb',
    nullable: true,
    select: false,
    comment:
      '법제처 본문 응답(법령은 법령, 자치법규는 LawService 아래). 인증키(OC)는 빼고 저장한다. 커서 평소 조회에서는 읽지 않는다. 본문을 받기 전이면 null',
  })
  rawResponse: Record<string, unknown> | null

  @OneToMany(() => LegalProvision, ({document}) => document)
  provisions: LegalProvision[]

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment:
      '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다',
  })
  contentFetchedAt: Date | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '이 문서 버전을 DB에 처음 저장한 시각',
  })
  createdAt: Date

  @UpdateDateColumn({
    type: 'timestamptz',
    comment: '문서 정보를 마지막으로 수정한 시각',
  })
  updatedAt: Date
}
