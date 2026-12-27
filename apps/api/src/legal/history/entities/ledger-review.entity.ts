import {
  Check,
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerReviewCatalog} from '@/legal/review/entities/ledger-review-catalog.entity'
import {SearchGeneration} from '@/legal/search/entities/search-generation.entity'

@Entity({
  schema: 'ledger',
  name: 'review',
  comment:
    '한 번의 법규 검토에 사용한 입력·근거 버전과 재개에 필요한 실행 상태를 보관한다.',
})
@Check(
  'review_check',
  `(((project_key IS NULL) = (temporary_key IS NOT NULL)) AND ((project_key IS NULL) = (expires_at IS NOT NULL)))`,
)
@Unique('review_temporary_key_key', ['temporaryKey'])
@ForeignKey(() => SearchGeneration, ['generationId'], ['id'], {
  name: 'review_generation_id_fkey',
})
@ForeignKey(() => LedgerReviewCatalog, ['catalog'], ['catalog'], {
  name: 'review_catalog_fkey',
})
export class LedgerReview {
  @PrimaryGeneratedColumn('uuid', {
    primaryKeyConstraintName: 'review_pkey',
    comment: '저장 기록을 다시 열 때 쓰는 검토 실행 UUID',
  })
  id: string

  @Column({
    name: 'project_key',
    type: 'text',
    nullable: true,
    comment: '검토가 속한 프로젝트 키. 임시 보관 시 비어 있다',
  })
  projectKey: string | null

  @Column({
    name: 'temporary_key',
    type: 'uuid',
    nullable: true,
    comment: '프로젝트 없이 보관한 검토의 임시 식별자',
  })
  temporaryKey: string | null

  @Column({
    name: 'expires_at',
    type: 'timestamptz',
    nullable: true,
    comment:
      '임시 검토의 보관 만료 시각. 프로젝트에 연결된 기록은 만료 시각이 없다',
  })
  expiresAt: Date | null

  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '검토 실행을 생성한 시각',
  })
  createdAt: Date

  @Column({
    name: 'generation_id',
    type: 'bigint',
    comment: '검토에 사용한 검색 색인 세대 ID',
  })
  generationId: string

  @Column({
    name: 'as_of',
    type: 'date',
    nullable: true,
    comment: '법규 적용을 검토할 기준일',
  })
  asOf: string | null

  @Column({
    name: 'known_at',
    type: 'timestamptz',
    comment: '검토에 사용한 자료를 확인한 시각',
  })
  knownAt: Date

  @Column({type: 'text', comment: '사용한 검토 목록 식별자'})
  catalog: string

  @Column({
    name: 'catalog_hash',
    type: 'text',
    comment: '실행 당시 검토 목록의 지문',
  })
  catalogHash: string

  @Column({type: 'jsonb', comment: '검토 항목별 버전 정보'})
  versions: unknown

  @Column({type: 'jsonb', comment: '건축계획 입력값과 자료 확인 상태'})
  input: unknown

  @Column({
    name: 'input_digest',
    type: 'text',
    comment: '입력값 변경을 대조하는 지문',
  })
  inputDigest: string

  @Column({type: 'text', comment: '검토 실행기 버전'})
  engine: string

  @Column({
    type: 'text',
    comment: '중단한 검토의 재개 가능 여부를 검사하는 기준값',
  })
  token: string

  @Column({type: 'jsonb', comment: '실행 당시 범위별 보류 상태의 변경 차수'})
  epochs: unknown

  @Column({
    type: 'text',
    default: '시작',
    comment: '시작·중단·저장완료 등 실행 상태',
  })
  state: string

  @Column({type: 'integer', default: 0, comment: '마지막으로 저장된 진행 단계'})
  step: number

  @Column({
    type: 'jsonb',
    nullable: true,
    comment: '근거와 미확인 사항을 포함한 검토 결과',
  })
  result: unknown
}
