import type {LegalReviewRequest} from '@archi/types'
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {ReviewFinding} from './review-finding.entity'

export type ReviewStatus = '시작' | '중단' | '저장완료'

@Entity({
  name: 'review',
  comment: '법규 검토를 한 번 실행한 기록. 입력값과 기준일을 그대로 남긴다.',
})
export class Review {
  @PrimaryGeneratedColumn('uuid', {comment: '검토 실행 번호'})
  id: string

  @Column({
    type: 'varchar',
    length: 80,
    nullable: true,
    comment: '프로젝트 이름. 프로젝트 없이 임시로 검토했으면 null',
  })
  projectKey: string | null

  @Column({
    type: 'date',
    nullable: true,
    comment: '법규를 확인하는 기준일. 입력하지 않았으면 null',
  })
  referenceDate: string | null

  @Column({type: 'jsonb', comment: '사용자가 입력한 계획 정보'})
  input: LegalReviewRequest

  @Column({
    length: 8,
    default: '시작',
    comment: '진행 상태(시작, 중단, 저장완료)',
  })
  status: ReviewStatus

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '임시 검토를 보관하는 기한. 프로젝트에 넣은 검토면 null',
  })
  expiresAt: Date | null

  @OneToMany(() => ReviewFinding, ({review}) => review)
  findings: ReviewFinding[]

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '해당 기록을 DB에 처음 저장한 시각',
  })
  createdAt: Date
}
