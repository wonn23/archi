import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {LedgerReview} from './ledger-review.entity'

@Entity({
  schema: 'ledger',
  name: 'history_link',
  comment:
    '재검토할 때 이전 근거와 현재 근거의 대조 후보를 기록한다. 법적 승계를 확정하지 않는다.',
})
@Check('history_link_relation_check', `(relation = '대조후보'::text)`)
@ForeignKey(() => LedgerReview, ['reviewId'], ['id'], {
  name: 'history_link_review_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['previous'], ['id'], {
  name: 'history_link_previous_fkey',
})
@ForeignKey(() => LedgerFragment, ['currentId'], ['id'], {
  name: 'history_link_current_id_fkey',
})
export class LedgerHistoryLink {
  @PrimaryColumn({
    name: 'review_id',
    type: 'uuid',
    primaryKeyConstraintName: 'history_link_pkey',
    comment: '근거를 대조한 검토 실행 ID',
  })
  reviewId: string

  @PrimaryColumn({
    type: 'integer',
    primaryKeyConstraintName: 'history_link_pkey',
    comment: '대조 결과를 저장한 실행 단계',
  })
  step: number

  @PrimaryColumn({
    type: 'bigint',
    primaryKeyConstraintName: 'history_link_pkey',
    comment: '이전 검토에서 참조한 조문 조각 ID',
  })
  previous: string

  @PrimaryColumn({
    name: 'current_id',
    type: 'bigint',
    primaryKeyConstraintName: 'history_link_pkey',
    comment: '현재 검토의 대조 후보 조문 조각 ID',
  })
  currentId: string

  @Column({type: 'text', comment: '두 근거의 관계 구분'})
  relation: string

  @Column({type: 'text', comment: '대조 후보로 연결한 이유'})
  reason: string
}
