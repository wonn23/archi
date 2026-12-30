import {ProvisionText} from '@/law/entities/provision-text.entity'
import {Entity, ForeignKey, Index, PrimaryColumn} from 'typeorm'
import {RuleReviewEvent} from './rule-review-event.entity'

@Entity({
  name: 'rule_review_basis',
  comment: '각 검수 이력에서 실제로 대조한 조문 판본',
})
@Index('rule_review_basis_text_ix', ['textId'])
export class RuleReviewBasis {
  @PrimaryColumn({
    type: 'bigint',
    comment: '검수 이력 번호(rule_review_event.id)',
  })
  @ForeignKey(() => RuleReviewEvent, {onDelete: 'RESTRICT'})
  eventId: string

  @PrimaryColumn({
    type: 'bigint',
    comment: '검수 당시 조문 판본 번호(provision_text.id)',
  })
  @ForeignKey(() => ProvisionText, {onDelete: 'RESTRICT'})
  textId: string
}
