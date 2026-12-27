import type {LegalAnnexFile} from '@archi/types'
import type {ProvisionKind} from '@/legal/document/utils/provision'
import {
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
  schema: 'ops',
  name: 'legal_provision',
  comment:
    '법령·자치법규의 한 버전을 조·항·호·별표 등으로 나눠 원문 순서와 상하 관계를 보존한다.',
})
@Unique('legal_provision_path_uq', ['documentId', 'path'])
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
    comment: '종류(장, 절, 조, 항, 호, 목, 별표, 서식, 부칙)',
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

  @Column({comment: '삭제된 조문인지("제8조 삭제 <2009.8.5>" 등)'})
  isDeleted: boolean

  @Column({
    type: 'jsonb',
    nullable: true,
    comment:
      '별표·서식 파일의 형식과 주소([{format, url}]). 별표·서식이 아니면 null',
  })
  files: LegalAnnexFile[] | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
