import {Check, Column, Entity, Index, PrimaryGeneratedColumn} from 'typeorm'

@Entity({
  schema: 'ops',
  name: 'batch',
  comment:
    '표본 이관 작업의 시작과 종료를 기록하고 동일 표본·파서의 완료 결과를 관리한다.',
})
@Check(
  'batch_lifecycle',
  `(isfinite(started) AND (btrim(sample) <> ''::text) AND (btrim(parser) <> ''::text) AND (jsonb_typeof(evidence) = 'object'::text) AND
CASE
    WHEN (status = '시작'::text) THEN ((finished IS NULL) AND (reason IS NULL) AND (evidence = '{}'::jsonb))
    ELSE ((finished IS NOT NULL) AND isfinite(finished) AND (finished >= started) AND
    CASE
        WHEN (status = ANY (ARRAY['완료'::text, '재사용'::text])) THEN (reason IS NULL)
        ELSE ((reason IS NOT NULL) AND (btrim(reason) <> ''::text))
    END)
END)`,
)
@Check(
  'batch_status_check',
  `(status = ANY (ARRAY['시작'::text, '완료'::text, '재사용'::text, '격리'::text, '중단'::text, '실패'::text]))`,
)
@Index('batch_completed_once', ['sample', 'parser'], {
  unique: true,
  where: "(status = '완료'::text)",
})
export class OpsBatch {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'batch_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '표본 이관 실행 ID',
  })
  id: string

  @Column({type: 'text', comment: '검증할 이관 표본 식별자'})
  sample: string

  @Column({type: 'text', comment: '원본을 해석한 파서 버전'})
  parser: string

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '표본 이관을 시작한 시각',
  })
  started: Date

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '처리를 끝낸 시각. 진행 중에는 비어 있다',
  })
  finished: Date | null

  @Column({
    type: 'text',
    comment: '시작·완료·재사용·격리·중단·실패 중 실행 상태',
  })
  status: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '격리·중단·실패를 결정한 사유',
  })
  reason: string | null

  @Column({
    type: 'jsonb',
    default: {},
    comment: '실행 결과를 대조하기 위한 건수와 지문 등 증거',
  })
  evidence: unknown
}
