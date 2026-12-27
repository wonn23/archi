import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({
  schema: 'stage',
  name: 'source',
  comment:
    '분야별 원천 테이블이 어느 검토에 쓰이며 어떤 방식으로 계산되는지 정의한다.',
})
export class StageSource {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'source_pkey',
    comment: '원천 규칙 테이블 이름',
  })
  name: string

  @Column({type: 'text', comment: '상한·높이 등 검토 용도 또는 분야 코드'})
  purpose: string

  @Column({
    type: 'text',
    comment: '산식·계산 단위·참조 항목 또는 안내 전용 여부',
  })
  formula: string
}
