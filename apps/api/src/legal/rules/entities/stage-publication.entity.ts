import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {SearchGeneration} from '@/legal/search/entities/search-generation.entity'

@Entity({
  schema: 'stage',
  name: 'publication',
  comment:
    '검색 세대를 게시하거나 이전 세대로 복귀한 이력을 작업별로 기록한다.',
})
@Check(
  'publication_mode_check',
  `(mode = ANY (ARRAY['게시'::text, '복귀'::text]))`,
)
@ForeignKey(() => SearchGeneration, ['previous'], ['id'], {
  name: 'publication_previous_fkey',
})
@ForeignKey(() => SearchGeneration, ['target'], ['id'], {
  name: 'publication_target_fkey',
})
export class StagePublication {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'publication_pkey',
    comment: '게시 또는 복귀 작업의 고유 키',
  })
  operation: string

  @Column({
    type: 'bigint',
    nullable: true,
    comment: '작업 직전에 활성화된 세대 ID. 최초 게시 때는 비어 있을 수 있다',
  })
  previous: string | null

  @Column({type: 'bigint', comment: '작업 결과 활성화한 세대 ID'})
  target: string

  @Column({
    type: 'text',
    comment: '새 색인을 게시했는지 이전 색인으로 복귀했는지 구분',
  })
  mode: string

  @Column({type: 'timestamptz', comment: '대상 세대를 게시하거나 복귀한 시각'})
  published: Date
}
