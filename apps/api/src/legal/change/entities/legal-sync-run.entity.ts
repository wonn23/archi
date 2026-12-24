import type {LegalCheckFailure} from '@archi/types'
import {Column, Entity, PrimaryGeneratedColumn} from 'typeorm'

/** 슬랙 전송 결과. 보낼내용없음은 변경사항이 없는 날에 보내지 않던 때의 기록에만 있다 */
export type SlackResult = '전송함' | '전송실패' | '보낼내용없음' | '설정없음'

@Entity({name: 'legal_sync_run', comment: '법령 개정 확인 작업의 실행 일지'})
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

  @Column({
    type: 'varchar',
    length: 16,
    nullable: true,
    comment:
      '슬랙 전송 결과(전송함, 전송실패, 보낼내용없음, 설정없음). null이면 아직 보내지 않았다',
  })
  slackResult: SlackResult | null

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '슬랙 전송 오류 종류. 웹훅 주소는 남기지 않는다',
  })
  slackError: string | null
}
