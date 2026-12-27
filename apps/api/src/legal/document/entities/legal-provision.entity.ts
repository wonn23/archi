import type {LegalAnnexFile} from '@archi/types'
import type {ProvisionKind} from '@/legal/document/utils/provision'
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LegalDocument} from './legal-document.entity'

@Entity({
  name: 'legal_provision',
  comment:
    '법령·자치법규의 한 버전을 조·항·호·별표 등으로 나눠 원문 순서와 상하 관계를 보존한다.',
})
@Unique('legal_provision_path_uq', ['documentId', 'path'])
@Index('legal_provision_article_idx', ['articleNo', 'branchNo'])
@Check(
  'legal_provision_file_verified_ck',
  `((kind)::text = ANY (ARRAY['별표'::text, '표구성'::text, '표행'::text, '주석'::text])) = ("isFileVerified" IS NOT NULL)`,
)
export class LegalProvision {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'PK_b5d4891e075d9966c1c14cc6d88',
    comment: '문서 버전 안에서 분리한 개별 조문·별표·서식의 내부 ID',
  })
  id: string

  @Column({
    type: 'bigint',
    comment: '이 조문이 든 법령·자치법규 버전(legal_document.id)',
  })
  documentId: string

  @ManyToOne(() => LegalDocument, ({provisions}) => provisions, {
    onDelete: 'RESTRICT',
  })
  @JoinColumn({
    name: 'documentId',
    foreignKeyConstraintName: 'legal_provision_document_fk',
  })
  document: LegalDocument

  @Index('legal_provision_parent_idx')
  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '상위 행(legal_provision.id). 장·조·별표·서식·부칙은 null. 조가 어느 장·절에 있는지는 sortOrder로 안다',
  })
  parentId: string | null

  @ManyToOne(() => LegalProvision, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'parentId',
    foreignKeyConstraintName: 'legal_provision_parent_fk',
  })
  parent: LegalProvision | null

  @Column({
    length: 8,
    comment:
      '종류(장, 절, 조, 항, 호, 목, 별표, 서식, 부칙, 별표 안의 표구성·표행·주석)',
  })
  kind: ProvisionKind

  @Column({
    length: 64,
    comment:
      '버전 안의 위치(예: 제4장제1절, 제84조제1항제4호, 제84조의2, 별표 24, 별지 제1호서식, 부칙 3). 규칙의 sourceArticle과 같은 표기. 부칙의 번호는 오래된 것부터 센 순서',
  })
  path: string

  @Column({type: 'int', comment: '버전 안의 원문 순서(0부터)'})
  sortOrder: number

  @Column({
    type: 'text',
    nullable: true,
    comment: '조·별표·서식의 제목 또는 부칙의 머리글. 없으면 null',
  })
  title: string | null

  @Column({
    type: 'text',
    comment:
      '그 행 자신의 원문(개정 표시 포함). 아래 행의 글은 넣지 않는다. 파일로만 있는 별표·서식은 빈 문자열. 경로가 겹쳐 나누지 못한 조는 조 전체의 글',
  })
  text: string

  @Column({
    length: 64,
    comment:
      '비교용 sha256. 공백과 날짜가 든 개정 표시(<개정 …>, [본조신설 …], (개정 …))를 뺀 글로 계산한다. 계산 방법을 바꾸면 rehash:legal-provisions로 다시 계산한다',
  })
  contentHash: string

  @Column({
    comment:
      '삭제된 조문·별표인지("제8조 삭제 <2009.8.5>", "제8조 <삭제 2009.8.5>", 별표 제목의 "[별표 7] 삭제" 등). 판정을 바꾸면 rehash:legal-provisions로 다시 계산한다',
  })
  isDeleted: boolean

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '별표·서식 파일의 형식과 주소([{format, url}]). 별표·서식이 아니면 null',
  })
  files: LegalAnnexFile[] | null

  @Column({
    type: 'boolean',
    nullable: true,
    comment:
      '글을 별표 원본 파일과 대조했는지. true는 대조를 마침, false는 별표와 그 아래 행(표구성·표행·주석) 가운데 아직 대조하지 않음, null은 대조 대상이 아님(조문·서식·부칙 등)',
  })
  isFileVerified: boolean | null

  @Column({
    type: 'int',
    nullable: true,
    comment: '조 번호. 조문이 아니면 null(예: 제80조의2는 80)',
  })
  articleNo: number | null

  @Column({
    type: 'int',
    nullable: true,
    comment: '조의 가지번호(예: 제80조의2는 2). 없으면 null',
  })
  branchNo: number | null

  @Column({
    type: 'text',
    nullable: true,
    select: false,
    comment: '검색용으로 공백과 가운뎃점을 뺀 제목과 글. 채우기 전이면 null',
  })
  searchText: string | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
