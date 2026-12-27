import {LegalSource} from '@/legal/document/entities/legal-source.entity'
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

export type LegalLinkType = '위임' | '인용' | '별표'

/** 연결을 알아낸 곳 */
export type LegalLinkOrigin = '법제처' | '본문' | '직접입력'

@Entity({
  name: 'legal_link',
  comment:
    '한 조문이 바뀌면 함께 확인해야 하는 법을 잇는다. 버전이 아니라 법과 조문 위치로 이어 개정돼도 끊기지 않는다.',
})
@Unique('legal_link_uq', [
  'baseSourceId',
  'basePath',
  'dependentSourceId',
  'dependentPath',
  'linkType',
  'origin',
])
export class LegalLink {
  @PrimaryGeneratedColumn({type: 'bigint', comment: '연결 하나의 ID'})
  id: string

  @Column({
    type: 'bigint',
    comment:
      '기준이 되는 법(legal_source.id). 이 법이 바뀌면 의존하는 법을 본다',
  })
  baseSourceId: string

  @ManyToOne(() => LegalSource, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'baseSourceId',
    foreignKeyConstraintName: 'legal_link_base_source_fk',
  })
  baseSource: LegalSource

  @Column({
    length: 64,
    default: '',
    comment:
      '기준 조문의 위치(예: 제58조). 법 전체면 빈 문자열. legal_provision.path와 같은 표기',
  })
  basePath: string

  @Index('legal_link_dependent_source_idx')
  @Column({type: 'bigint', comment: '의존하는 법(legal_source.id)'})
  dependentSourceId: string

  @ManyToOne(() => LegalSource, {onDelete: 'RESTRICT'})
  @JoinColumn({
    name: 'dependentSourceId',
    foreignKeyConstraintName: 'legal_link_dependent_source_fk',
  })
  dependentSource: LegalSource

  @Column({
    length: 64,
    default: '',
    comment:
      '의존하는 조문의 위치(예: 제80조의2). 조문을 모르면 빈 문자열이고 그 법 전체를 뜻한다',
  })
  dependentPath: string

  @Column({length: 8, comment: '연결 종류(위임, 인용, 별표)'})
  linkType: LegalLinkType

  @Column({
    length: 8,
    comment:
      '연결을 알아낸 곳(법제처: 위임법령·자치법규 연계 자료, 본문: 조문에 적힌 인용, 직접입력)',
  })
  origin: LegalLinkOrigin

  @Column({
    type: 'text',
    nullable: true,
    comment: '연결의 근거가 된 문구. 없으면 null',
  })
  evidenceText: string | null

  @Column({type: 'timestamptz', comment: '이 연결을 마지막으로 확인한 일시'})
  lastSeenAt: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '연결이 없어진 것을 확인한 일시. null이면 지금도 이어져 있다',
  })
  endedAt: Date | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
