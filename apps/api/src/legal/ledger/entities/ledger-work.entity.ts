import {Column, Entity, Index, PrimaryGeneratedColumn, Unique} from 'typeorm'

@Entity({
  schema: 'ledger',
  name: 'work',
  comment: '법령과 자치법규를 개정 판본과 구분해 법규별로 한 번씩 등록한다.',
})
@Unique('work_provider_kind_source_key_key', ['provider', 'kind', 'sourceKey'])
@Index('work_area', ['jurisdiction', 'kind'])
export class LedgerWork {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'work_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '여러 판본이 공유하는 법규 ID',
  })
  id: string

  @Column({type: 'text', comment: '법규를 제공한 기관 또는 서비스'})
  provider: string

  @Column({
    name: 'source_key',
    type: 'text',
    comment: '제공처가 법규에 부여한 식별 키',
  })
  sourceKey: string

  @Column({type: 'text', comment: '법령·자치법규 등 법규 종류'})
  kind: string

  @Column({type: 'text', comment: '적용 관할 식별자'})
  jurisdiction: string

  @Column({type: 'text', comment: '법규 소관 기관'})
  authority: string
}
