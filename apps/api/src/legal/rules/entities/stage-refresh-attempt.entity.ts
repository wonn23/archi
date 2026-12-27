import {Check, Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  schema: 'stage',
  name: 'refresh_attempt',
  comment:
    '자료 갱신을 시도한 범위별로 성공 여부와 실패 후 재시도 계획을 기록한다.',
})
@Check('refresh_attempt_retries_check', `(retries >= 0)`)
@Check(
  'refresh_attempt_check',
  `((succeeded = (failure IS NULL)) AND ((NOT succeeded) OR (retry_at IS NULL)))`,
)
@Unique('refresh_attempt_operation_key', ['operation'])
export class StageRefreshAttempt {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'refresh_attempt_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '자료 갱신 시도 ID',
  })
  id: string

  @Column({type: 'text', comment: '해당 갱신 작업을 구분하는 고유 키'})
  operation: string

  @Column({type: 'text', comment: '갱신을 시도한 자료의 범위'})
  scope: string

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '갱신을 시도한 시각',
  })
  attempted: Date

  @Column({type: 'boolean', comment: '갱신 작업의 성공 여부'})
  succeeded: boolean

  @Column({
    type: 'text',
    nullable: true,
    comment: '갱신 실패 원인. 성공하면 비어 있다',
  })
  failure: string | null

  @Column({
    name: 'retry_at',
    type: 'timestamptz',
    nullable: true,
    comment: '다음 재시도 예정 시각. 재시도가 없으면 비어 있다',
  })
  retryAt: Date | null

  @Column({type: 'integer', comment: '해당 작업의 재시도 횟수'})
  retries: number
}
