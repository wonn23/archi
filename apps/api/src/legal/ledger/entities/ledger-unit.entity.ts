import {
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerWork} from './ledger-work.entity'

@Entity({
  schema: 'ledger',
  name: 'unit',
  comment: '법규의 판본이 달라져도 같은 조문을 추적하기 위한 식별 단위다.',
})
@Unique('unit_work_id_stable_key_key', ['workId', 'stableKey'])
@Unique('unit_id_work_id_key', ['id', 'workId'])
@ForeignKey(() => LedgerWork, ['workId'], ['id'], {
  name: 'unit_work_id_fkey',
  onDelete: 'RESTRICT',
})
export class LedgerUnit {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'unit_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '조문 단위 ID',
  })
  id: string

  @Column({name: 'work_id', type: 'bigint', comment: '조문이 속한 법규 ID'})
  workId: string

  @Column({
    name: 'stable_key',
    type: 'text',
    comment: '같은 법규 안에서 조문 단위를 구분하는 고정 키',
  })
  stableKey: string
}
