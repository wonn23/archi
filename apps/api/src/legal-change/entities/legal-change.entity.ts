import {Law} from '@/law/entities/laws.entity'
import type {VersionChange} from '@/legal-change/utils/version-diff'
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

@Entity({name: 'legal_change'})
@Check(
  'legal_change_version_ck',
  `("lawVersionId" IS NULL) <> ("ordinanceVersionId" IS NULL)
  AND ("lawVersionId" IS NULL) = ("previousLawVersionId" IS NULL)
  AND ("ordinanceVersionId" IS NULL) = ("previousOrdinanceVersionId" IS NULL)`,
)
export class LegalChange {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '바로 앞에 시행된 법령 버전(laws.id). 조례면 null',
  })
  previousLawVersionId: string | null

  @ManyToOne(() => Law, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'previousLawVersionId',
    foreignKeyConstraintName: 'legal_change_previous_law_version_fk',
  })
  previousLawVersion: Law | null

  @Index('legal_change_law_version_uq', {unique: true})
  @Column({
    type: 'bigint',
    nullable: true,
    comment: '새 법령 버전(laws.id). 조례면 null. 새 버전마다 한 행만 있다',
  })
  lawVersionId: string | null

  @ManyToOne(() => Law, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'lawVersionId',
    foreignKeyConstraintName: 'legal_change_law_version_fk',
  })
  lawVersion: Law | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '바로 앞에 시행된 조례 버전(ordinances.id). 법령이면 null',
  })
  previousOrdinanceVersionId: string | null

  @ManyToOne(() => Ordinance, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'previousOrdinanceVersionId',
    foreignKeyConstraintName: 'legal_change_previous_ordinance_version_fk',
  })
  previousOrdinanceVersion: Ordinance | null

  @Index('legal_change_ordinance_version_uq', {unique: true})
  @Column({
    type: 'bigint',
    nullable: true,
    comment:
      '새 조례 버전(ordinances.id). 법령이면 null. 새 버전마다 한 행만 있다',
  })
  ordinanceVersionId: string | null

  @ManyToOne(() => Ordinance, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'ordinanceVersionId',
    foreignKeyConstraintName: 'legal_change_ordinance_version_fk',
  })
  ordinanceVersion: Ordinance | null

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
