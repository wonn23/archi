import type {LegalAnnexFile} from '@archi/types'
import {Law} from '@/law/entities/laws.entity'
import type {ProvisionKind} from '@/legal-provision/utils/provisions'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {
  Check,
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm'

@Entity({name: 'legal_provision'})
@Check(
  'legal_provision_version_ck',
  '("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)',
)
@Index('legal_provision_law_path_uq', ['lawVersionId', 'path'], {
  unique: true,
  where: '"lawVersionId" IS NOT NULL',
})
@Index('legal_provision_ordinance_path_uq', ['ordinanceVersionId', 'path'], {
  unique: true,
  where: '"ordinanceVersionId" IS NOT NULL',
})
export class LegalProvision {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '법령 버전(laws.id). 조례의 조문이면 null',
  })
  lawVersionId: string | null

  @ManyToOne(() => Law, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'lawVersionId',
    foreignKeyConstraintName: 'legal_provision_law_version_fk',
  })
  lawVersion: Law | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '조례 버전(ordinances.id). 법령의 조문이면 null',
  })
  ordinanceVersionId: string | null

  @ManyToOne(() => Ordinance, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'ordinanceVersionId',
    foreignKeyConstraintName: 'legal_provision_ordinance_version_fk',
  })
  ordinanceVersion: Ordinance | null

  @Index('legal_provision_parent_idx')
  @Column({
    type: 'bigint',
    nullable: true,
    comment: '상위 행(legal_provision.id). 조·별표는 null',
  })
  parentId: string | null

  @ManyToOne(() => LegalProvision, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'parentId',
    foreignKeyConstraintName: 'legal_provision_parent_fk',
  })
  parent: LegalProvision | null

  @Column({length: 8, comment: '종류(조, 항, 호, 목, 별표)'})
  kind: ProvisionKind

  @Column({
    length: 64,
    comment:
      '버전 안의 위치(예: 제84조제1항제4호, 제84조의2, 별표 24). 규칙의 sourceArticle과 같은 표기',
  })
  path: string

  @Column({type: 'int', comment: '버전 안의 원문 순서(0부터)'})
  sortOrder: number

  @Column({
    type: 'text',
    nullable: true,
    comment: '조 제목 또는 별표 제목. 없으면 null',
  })
  title: string | null

  @Column({
    type: 'text',
    comment:
      '그 행 자신의 원문(개정 표시 포함). 아래 행의 글은 넣지 않는다. 파일로만 있는 별표는 빈 문자열. 경로가 겹쳐 나누지 못한 조는 조 전체의 글',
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
    comment: '별표 파일의 형식과 주소([{format, url}]). 별표가 아니면 null',
  })
  files: LegalAnnexFile[] | null

  @CreateDateColumn({type: 'timestamptz', comment: '저장 일시'})
  createdAt: Date
}
