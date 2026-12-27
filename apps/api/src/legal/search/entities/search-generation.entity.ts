import {Check, Column, Entity, Index, PrimaryGeneratedColumn} from 'typeorm'

@Entity({
  schema: 'search',
  name: 'generation',
  comment:
    '검색 색인을 세대별로 관리하고 검증을 마친 한 세대를 활성 상태로 제공한다.',
})
@Check(
  'generation_state_check',
  `(state = ANY (ARRAY['구축'::text, '검증'::text, '활성'::text, '보존'::text, '만료'::text]))`,
)
@Check(
  'state_time',
  `((state <> ALL (ARRAY['활성'::text, '보존'::text, '만료'::text])) OR (published IS NOT NULL))`,
)
@Index('only_active', ['state'], {
  unique: true,
  where: "(state = '활성'::text)",
})
export class SearchGeneration {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'generation_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '검색 색인 세대 ID',
  })
  id: string

  @Column({
    name: 'known_at',
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment:
      '이 세대를 만들 때 반영한 자료의 확인 시각. 조문 시행일과 구분한다',
  })
  knownAt: Date

  @Column({type: 'text', comment: '검색어와 본문을 분석하는 방식의 버전'})
  analyzer: string

  @Column({type: 'text', comment: '검색 결과 순위를 계산하는 방식의 버전'})
  ranker: string

  @Column({type: 'text', comment: '이 세대가 사용하는 검색 자료 목록 식별자'})
  catalog: string

  @Column({
    type: 'jsonb',
    comment: '세대 구성과 검증에 쓰는 문서·원장·사전 등의 정보',
  })
  manifest: unknown

  @Column({
    type: 'text',
    default: '구축',
    comment: '구축·검증·활성·보존·만료 중 색인의 현재 상태',
  })
  state: string

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '세대를 활성화한 시각. 미게시 세대는 비어 있다',
  })
  published: Date | null
}
