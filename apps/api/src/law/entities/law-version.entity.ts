import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {Law} from './law.entity'

@Entity({
  name: 'law_version',
  comment:
    '한 법의 시행본 하나. 공포본이 같아도 시행일이 다르면 행이 다르다. 기준일에 맞는 버전을 고르는 데 쓴다.',
})
@Unique('law_version_uq', ['lawId', 'serialNo', 'effectiveDate'])
export class LawVersion {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({type: 'bigint', comment: '어느 법의 버전인지(law.id)'})
  lawId: string

  @ManyToOne(() => Law, {onDelete: 'RESTRICT', nullable: false})
  @JoinColumn()
  law: Law

  @Column({
    type: 'text',
    comment:
      '법령일련번호 또는 자치법규일련번호. 공포본을 구분하고 원문을 다시 받는 열쇠다',
  })
  serialNo: string

  @Column({
    type: 'text',
    comment: '그 버전 당시의 이름. 이름이 바뀐 법의 과거 검토에 쓴다',
    collation: 'C',
  })
  name: string

  @Column({
    type: 'text',
    comment: '공포번호. 화면과 검토서에 근거로 적는다',
  })
  promulgationNo: string

  @Column({
    type: 'date',
    comment:
      '공포일. 나중에 공포된 개정이 먼저 시행된 경우를 가려낸다(예: 김천)',
  })
  promulgatedDate: string

  @Column({type: 'date', comment: '시행일. 기준일의 버전을 고르는 값'})
  effectiveDate: string

  @Column({
    type: 'text',
    comment:
      '제정·개정 구분(제정, 일부개정, 전부개정, 타법개정, 폐지 등). 폐지 버전은 본문이 와도 쓰지 않는다',
  })
  revisionType: string

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment:
      '본문을 조문으로 나눠 모두 저장한 시각. null이면 개정은 알지만 본문이 아직 없어 확인필요로 둔다',
  })
  contentSavedAt: Date | null
}
