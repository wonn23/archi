import type {LegalCheckFailure} from '@archi/types'
import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm'

@Entity({name: 'legal_sync_run'})
export class LegalSyncRun {
  @PrimaryGeneratedColumn({type: 'bigint'})
  id: string

  @Column({type: 'timestamptz', comment: '시작 일시'})
  startedAt: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '끝까지 확인한 일시. null이면 확인 중이거나 중간에 멈췄다',
  })
  finishedAt: Date | null

  @Column({type: 'int', default: 0, comment: '확인한 법령·조례 수'})
  checkedCount: number

  @Column({type: 'int', default: 0, comment: '새로 저장한 버전 수'})
  newVersionCount: number

  @Column({
    type: 'jsonb',
    default: [],
    comment:
      '확인하지 못한 법령·조례([{target, reason}]). reason은 오류 종류만 적고 인증키가 든 URL은 남기지 않는다',
  })
  failures: LegalCheckFailure[]
}
