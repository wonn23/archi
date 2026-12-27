import {
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'
import {BulkJob} from './bulk-job.entity'

@Entity({
  schema: 'bulk',
  name: 'attempt',
  comment: '이관 구간마다 실행한 작업과 재시도 결과를 기록한다.',
})
@ForeignKey(() => BulkAttempt, ['previous'], ['id'], {
  name: 'attempt_previous_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => BulkJob, ['version', 'part'], ['version', 'part'], {
  name: 'attempt_version_part_fkey',
  onDelete: 'RESTRICT',
})
@Index('one_finish', ['version', 'part'], {
  unique: true,
  where: "(status = ANY (ARRAY['완료'::text, '격리'::text]))",
})
@Index('one_open', ['version', 'part'], {
  unique: true,
  where: "(status = '시작'::text)",
})
export class BulkAttempt {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'attempt_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '구간별 실행 ID',
  })
  id: string

  @Column({type: 'text', comment: '이관 계획 버전'})
  version: string

  @Column({type: 'text', comment: '실행 대상 구간 코드'})
  part: string

  @Column({type: 'text', comment: '여러 구간을 함께 실행한 작업의 이름'})
  run: string

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '구간 처리 시작 시각',
  })
  started: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '처리 종료 시각. 진행 중이면 비어 있다',
  })
  finished: Date | null

  @Column({
    type: 'text',
    default: '시작',
    comment: '시작·완료·재사용·격리·중단·실패 중 현재 상태',
  })
  status: string

  @Column({type: 'text', nullable: true, comment: '격리·중단·실패 사유'})
  reason: string | null

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '결과를 재사용한 이전 실행 ID',
  })
  previous: string | null

  @Column({
    type: 'jsonb',
    default: {},
    comment: '처리 건수와 입력·대응 결과를 대조할 검증 정보',
  })
  evidence: unknown
}
