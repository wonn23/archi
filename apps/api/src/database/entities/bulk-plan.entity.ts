import {
  Check,
  Column,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'

@Entity({
  schema: 'bulk',
  name: 'plan',
  comment:
    '기존 자료의 어떤 위치를 어느 구간에서 이관할지 원본 키별로 기록한다.',
})
@Check(
  'plan_src_check',
  `(src = ANY (ARRAY['S'::text, 'D'::text, 'P'::text, 'R'::text]))`,
)
@Check('plan_issue_check', `((issue IS NULL) OR (length(issue) > 0))`)
@Check('plan_check', `((issue IS NOT NULL) OR (digest IS NOT NULL))`)
@Unique('plan_version_src_k_loc_key', ['version', 'src', 'k', 'loc'])
@Index('plan_part', ['version', 'part', 'id'])
@Index('plan_path', ['version', 'doc', 'path'])
export class BulkPlan {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'plan_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '위치별 계획 ID. bulk.binding.slot에서 참조한다',
  })
  id: string

  @Column({type: 'text', comment: '이관 계획 버전'})
  version: string

  @Column({type: 'text', comment: '처리를 담당하는 구간 코드'})
  part: string

  @Column({
    type: 'text',
    comment: '원본 종류. S 수집 회차, D 문서, P 조문, R 규칙',
  })
  src: string

  @Column({type: 'bigint', comment: '기존 테이블의 행 ID'})
  k: string

  @Column({type: 'text', comment: '같은 원본 행 안의 본문·첨부 등 세부 위치'})
  loc: string

  @Column({type: 'bigint', nullable: true, comment: '소속 원본 문서 ID'})
  doc: string | null

  @Column({type: 'text', comment: '조문 번호 또는 이관 대상의 위치 표기'})
  path: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '계층을 구성하는 상위 항목의 경로',
  })
  parent: string | null

  @Column({type: 'integer', comment: '상위 항목부터 처리하기 위한 계층 깊이'})
  depth: number

  @Column({type: 'text', comment: '판본·조문·별표 등 대상의 세부 유형'})
  kind: string

  @Column({type: 'text', comment: '변환 전 원본을 대조하기 위한 지문'})
  raw: string

  @Column({type: 'text', nullable: true, comment: '대상 내용의 검증 지문'})
  digest: string | null

  @Column({type: 'text', nullable: true, comment: '정규화한 내용의 비교 지문'})
  norm: string | null

  @Column({
    type: 'text',
    nullable: true,
    comment: '이 위치를 이관 대상에서 격리하는 사유',
  })
  issue: string | null

  @Column({type: 'jsonb', comment: '원장에 연결할 때 필요한 종류별 부가 정보'})
  info: unknown
}
