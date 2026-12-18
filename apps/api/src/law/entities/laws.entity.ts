import type {LawStatus} from '@/law/dto/law-search-request.dto'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

/**
 * 법제처 현행법령(시행일) 목록 조회(target=eflaw) 결과. 한 행 = 한 법령 버전의 한 시행일.
 * 같은 법령일련번호(MST)라도 부칙에 따라 시행일이 여러 개일 수 있어 둘을 묶어 고유 키로 둔다.
 */
@Entity('laws')
@Index('laws_version_uq', ['lawSerialNo', 'effectiveDate'], {unique: true})
export class Law {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  /** 법령ID. 같은 법령의 모든 버전이 공유한다(예: 009294) */
  @Index('laws_law_id_idx')
  @Column({type: 'varchar', length: 16})
  lawId: string

  /** 법령일련번호(MST). 버전마다 다르다 */
  @Column({type: 'varchar', length: 16})
  lawSerialNo: string

  /** 현행연혁코드. 조회한 시점 기준이라 시행일이 지나면 SCHEDULED가 CURRENT로 바뀐다 */
  @Column({type: 'varchar', length: 16})
  status: LawStatus

  /** 법령명한글 */
  @Column({type: 'varchar', length: 255})
  name: string

  /** 법령약칭명 */
  @Column({type: 'varchar', length: 255, nullable: true})
  abbreviation: string | null

  /** 법령구분명(법률·대통령령·국토교통부령 등) */
  @Column({type: 'varchar', length: 32})
  kindName: string

  /** 소관부처명. 공동 소관이면 쉼표로 이어진다 */
  @Column({type: 'varchar', length: 255})
  ministryName: string

  /** 소관부처코드. 공동 소관이면 쉼표로 이어진다 */
  @Column({type: 'varchar', length: 255})
  ministryCode: string

  /** 공포번호. 앞자리 0을 지키려고 문자열로 둔다(예: 01638) */
  @Column({type: 'varchar', length: 16})
  promulgationNo: string

  /** 제개정구분명(제정·일부개정·타법개정 등) */
  @Column({type: 'varchar', length: 16})
  revisionType: string

  @Column({type: 'date'})
  promulgationDate: string

  @Column({type: 'date'})
  effectiveDate: string

  /** 자법타법여부 */
  @Column({type: 'varchar', length: 16, nullable: true})
  selfOrOtherLaw: string | null

  /** 공동부령정보 */
  @Column({type: 'text', nullable: true})
  jointOrdinanceInfo: string | null

  /** 법령상세링크. 인증키(OC)는 빼고 저장한다 */
  @Column({type: 'varchar', length: 512})
  detailPath: string

  @CreateDateColumn()
  createdAt: Date

  @UpdateDateColumn()
  updatedAt: Date
}
