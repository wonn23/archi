import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({
  schema: 'stage',
  name: 'lineage_candidate',
  comment:
    '조문 이동·분할·병합 등을 검토할 때 전후 출처를 대조할 후보를 보관한다.',
})
export class StageLineageCandidate {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'lineage_candidate_pkey',
    comment: '대조할 변경 사례의 식별자',
  })
  scenario: string

  @PrimaryColumn({
    name: 'previous_source',
    type: 'integer',
    primaryKeyConstraintName: 'lineage_candidate_pkey',
    comment: '변경 전 근거 자료 번호',
  })
  previousSource: number

  @PrimaryColumn({
    name: 'current_source',
    type: 'integer',
    primaryKeyConstraintName: 'lineage_candidate_pkey',
    comment: '변경 후 대조할 근거 자료 번호',
  })
  currentSource: number

  @Column({type: 'text', comment: '두 자료를 비교 후보로 제시하는 사유'})
  reason: string
}
