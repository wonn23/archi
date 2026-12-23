import type {LawStatus} from '@/law/dto/law-search-request.dto'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity({
  name: 'laws',
})
@Index('laws_version_uq', ['lawSerialNo', 'effectiveDate'], {unique: true})
export class Law {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Index('laws_law_id_idx')
  @Column({
    length: 16,
    comment: '법령ID. 같은 법령의 모든 버전이 공유한다(예: 009294)',
  })
  lawId: string

  @Column({
    length: 16,
    comment: '법령일련번호(MST). 버전마다 다르다',
  })
  lawSerialNo: string

  @Column({
    length: 16,
    comment:
      '현행연혁코드(연혁, 시행예정, 현행). 조회 시점 기준이라 시행일이 지나면 시행예정이 현행으로 바뀐다',
  })
  status: LawStatus

  @Column({length: 255, comment: '법령명한글'})
  name: string

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '법령약칭명',
  })
  abbreviation: string | null

  @Column({
    length: 32,
    comment: '법령구분명(법률·대통령령·국토교통부령 등)',
  })
  kindName: string

  @Column({
    length: 255,
    comment: '소관부처명. 공동 소관이면 쉼표로 이어진다',
  })
  ministryName: string

  @Column({
    length: 255,
    comment: '소관부처코드. 공동 소관이면 쉼표로 이어진다',
  })
  ministryCode: string

  @Column({
    length: 16,
    comment: '공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638)',
  })
  promulgationNo: string

  @Column({
    length: 16,
    comment: '제개정구분명(제정·일부개정·타법개정 등)',
  })
  revisionType: string

  @Column({type: 'date', comment: '공포일자'})
  promulgationDate: string

  @Column({type: 'date', comment: '시행일자'})
  effectiveDate: string

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    comment: '자법타법여부',
  })
  selfOrOtherLaw: string | null

  @Column({type: 'text', nullable: true, comment: '공동부령정보'})
  jointOrdinanceInfo: string | null

  @Column({
    length: 512,
    comment: '법령상세링크. 인증키(OC)는 빼고 저장한다',
  })
  detailPath: string

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment:
      '본문을 조문(legal_provision)으로 모두 저장한 일시. null이면 본문이 없는 버전이다',
  })
  contentFetchedAt: Date | null

  @CreateDateColumn({type: 'timestamptz', comment: '저장 일시'})
  createdAt: Date

  @UpdateDateColumn({type: 'timestamptz', comment: '수정 일시'})
  updatedAt: Date
}
