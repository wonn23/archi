import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
} from 'typeorm'

export type RuleSetType =
  | '건폐율용적률'
  | '높이제한'
  | '건물용도'
  | '대지안의공지'
  | '공개공지'
  | '부설주차장'
export type RuleSetStatus = '초안' | '확인' | '폐기' | '미수집'

@Entity({
  name: 'rule_set',
  comment:
    '한 지역의 한 종류 규칙 묶음(예: 김천시 대지 안의 공지). 사람이 조례와 대조해 확인하는 단위다. 근거 자리나 수치가 바뀌면 고치지 않고 새 묶음을 만든다.',
})
@Index('rule_set_lookup_ix', ['type', 'regionCode'])
export class RuleSet {
  @PrimaryGeneratedColumn('identity', {type: 'bigint', comment: '내부 번호'})
  id: string

  @Column({
    type: 'text',
    comment:
      '규칙 종류(건폐율용적률, 높이제한, 건물용도, 대지안의공지, 공개공지, 부설주차장). 새 종류는 값만 더한다',
  })
  type: RuleSetType

  @Column({
    type: 'text',
    comment:
      '적용 지역코드. PNU의 공통 앞자리(예: 김천 47150). 전국은 빈 문자열',
  })
  regionCode: string

  @Column({
    type: 'text',
    comment:
      '상태(초안, 확인, 폐기, 미수집). 못 모은 것(확인필요)과 규정이 없는 것(해당없음)을 가른다',
  })
  status: RuleSetStatus

  @Column({
    type: 'text',
    nullable: true,
    comment: '오기나 해석처럼 다음 사람이 알아야 할 말. 없으면 null',
  })
  note: string | null

  @CreateDateColumn({
    type: 'timestamptz',
    comment: '만든 시각. 같은 지역의 묶음을 순서대로 본다',
  })
  createdAt: Date
}
