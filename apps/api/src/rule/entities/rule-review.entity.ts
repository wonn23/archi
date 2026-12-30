import type {IndividualReviewStatus} from '@archi/types'
import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {Rule} from './rule.entity'

export abstract class ReviewRecord {
  @Column({type: 'text', comment: '규칙 한 건의 검수 상태'})
  status: IndividualReviewStatus

  @Column({
    type: 'integer',
    comment: '규칙별로 증가하는 검수 버전. 0은 이관 직후',
  })
  version: number

  @Column({
    type: 'text',
    comment: '검수한 규칙과 근거를 식별하는 값. 이관 시 빈 문자열',
  })
  token: string

  @Column({
    type: 'text',
    nullable: true,
    comment: '처리자가 직접 입력한 표시명',
  })
  checkedBy: string | null

  @Column({
    type: 'timestamptz',
    nullable: true,
    comment: '서버에서 검수 상태를 기록한 시각',
  })
  checkedAt: Date | null

  @Column({type: 'text', nullable: true, comment: '상태 변경 사유'})
  reason: string | null

  @Column({
    type: 'jsonb',
    comment: '검수 당시 근거 조문 판본 번호 목록(provision_text.id)',
  })
  basisIds: string[]
}

@Entity({
  name: 'rule_review',
  comment:
    '개별 규칙의 현재 검수 결과. 규칙 번호와 버전으로 마지막 변경 이력을 찾는다.',
})
@Check('rule_review_version_ck', '(version >= 0)')
export class RuleReview extends ReviewRecord {
  @PrimaryColumn({type: 'bigint', comment: '검수 대상 규칙 번호(rule.id)'})
  @ForeignKey(() => Rule, {onDelete: 'RESTRICT'})
  ruleId: string
}
