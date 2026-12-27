import {Column, Entity, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  schema: 'ledger',
  name: 'topic',
  comment:
    '검토 목록에서 건축행위별로 확인할 분야와 탐색 시작 조건을 정의한다.',
})
@Unique('topic_catalog_action_code_key', ['catalog', 'action', 'code'])
export class LedgerTopic {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'topic_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '검토 항목 ID',
  })
  id: string

  @Column({type: 'text', comment: '소속 검토 목록 식별자'})
  catalog: string

  @Column({type: 'text', comment: '목록 안에서 항목을 구분하는 코드'})
  code: string

  @Column({type: 'text', comment: '신축 등 검토 대상 건축행위'})
  action: string

  @Column({type: 'text', comment: '화면에 표시할 분야명'})
  label: string

  @Column({
    name: 'trigger_spec',
    type: 'jsonb',
    comment: '근거 탐색을 시작할 조건과 관련 근거 목록',
  })
  triggerSpec: unknown
}
