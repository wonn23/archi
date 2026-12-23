import type {OrdinanceStatus} from '@/ordinance/dto/ordinance-search-request.dto'
import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm'

@Entity({
  name: 'ordinances',
})
export class Ordinance {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Index('ordinances_ordinance_id_idx')
  @Column({
    length: 16,
    comment: '자치법규ID. 같은 자치법규의 모든 버전이 공유한다',
  })
  ordinanceId: string

  @Index('ordinances_serial_no_uq', {unique: true})
  @Column({
    length: 16,
    comment: '자치법규일련번호(MST). 버전마다 다르다',
  })
  ordinanceSerialNo: string

  @Column({
    length: 16,
    comment:
      '현행연혁코드(현행, 연혁). 법제처 기준이며 시행 중이라는 뜻이 아니다. 현행은 가장 최근에 공포된 버전이라 시행 전일 수 있으므로, 시행 중인 버전은 시행일자로 고른다',
  })
  status: OrdinanceStatus

  @Index('ordinances_name_idx')
  @Column({length: 255, comment: '자치법규명'})
  name: string

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '자치법규분야명',
  })
  fieldName: string | null

  @Column({length: 32, comment: '자치법규종류(조례·규칙·훈령·고시 등)'})
  kindName: string

  @Index('ordinances_local_government_idx')
  @Column({
    length: 64,
    comment: '지자체기관명(예: 서울특별시, 경기도 수원시)',
  })
  localGovernmentName: string

  @Column({
    length: 16,
    comment: '공포번호. 앞자리 0을 지키려고 문자열로 둔다',
  })
  promulgationNo: string

  @Column({
    length: 16,
    comment: '제개정구분명(제정·일부개정·전부개정 등)',
  })
  revisionType: string

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    comment: '참조데이터구분',
  })
  referenceDataType: string | null

  @Column({type: 'date', comment: '공포일자'})
  promulgationDate: string

  @Column({type: 'date', comment: '시행일자'})
  effectiveDate: string

  @Column({
    length: 512,
    comment: '자치법규상세링크. 인증키(OC)는 빼고 저장한다',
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
