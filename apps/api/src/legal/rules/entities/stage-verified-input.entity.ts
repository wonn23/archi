import {Column, Entity, PrimaryColumn, Unique} from 'typeorm'

@Entity({
  schema: 'stage',
  name: 'verified_input',
  comment:
    '건폐율·용적률 규칙의 검증 기준이 되는 원천 입력값과 근거 위치를 보관한다.',
})
@Unique('verified_input_metric_zone_key', ['metric', 'zone'])
export class StageVerifiedInput {
  @PrimaryColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'verified_input_pkey',
    comment: '검증 대상으로 지정한 원천 규칙 행 ID',
  })
  id: string

  @Column({
    type: 'varchar',
    length: 32,
    collation: 'C',
    nullable: true,
    comment: '건폐율 또는 용적률 등 검증 지표',
  })
  metric: string | null

  @Column({
    type: 'varchar',
    length: 32,
    collation: 'C',
    nullable: true,
    comment: '검증 대상 용도지역명',
  })
  zone: string | null

  @Column({
    type: 'varchar',
    length: 64,
    nullable: true,
    comment: '적용 조건을 분류하는 표시',
  })
  flag: string | null

  @Column({
    type: 'varchar',
    length: 255,
    nullable: true,
    comment: '적용 조건의 상세 설명',
  })
  note: string | null

  @Column({type: 'jsonb', nullable: true, comment: '검증 시점의 규칙 입력값'})
  data: unknown

  @Column({
    name: 'topic_id',
    type: 'bigint',
    nullable: true,
    comment: '검토 분야의 항목 ID',
  })
  topicId: string | null

  @Column({
    name: 'fragment_id',
    type: 'bigint',
    nullable: true,
    comment: '근거를 확인한 조문 조각 ID',
  })
  fragmentId: string | null

  @Column({
    name: 'edition_id',
    type: 'bigint',
    nullable: true,
    comment: '근거 조문이 속한 판본 ID',
  })
  editionId: string | null
}
