import {Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerFragment} from '@/legal/ledger/entities/ledger-fragment.entity'
import {StageVerifiedInput} from './stage-verified-input.entity'

@Entity({
  schema: 'stage',
  name: 'required_ground',
  comment:
    '검증된 상한 규칙의 근거에서 누락되거나 변경된 조문이 있는지 확인할 기준을 저장한다.',
})
@ForeignKey(() => StageVerifiedInput, ['sourceId'], ['id'], {
  name: 'required_ground_source_id_fkey',
})
@ForeignKey(() => LedgerFragment, ['fragmentId'], ['id'], {
  name: 'required_ground_fragment_id_fkey',
})
export class StageRequiredGround {
  @PrimaryColumn({
    name: 'source_id',
    type: 'bigint',
    primaryKeyConstraintName: 'required_ground_pkey',
    comment: '근거가 필요한 stage.verified_input 원천 행 ID',
  })
  sourceId: string

  @PrimaryColumn({
    name: 'fragment_id',
    type: 'bigint',
    primaryKeyConstraintName: 'required_ground_pkey',
    comment: '필수 근거로 지정한 조문 조각 ID',
  })
  fragmentId: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'required_ground_pkey',
    comment: '산정·예외·단서 등 필수 근거의 구분',
  })
  role: string

  @Column({
    name: 'expected_digest',
    type: 'text',
    comment: '대조 기준으로 확정한 조문 본문 지문',
  })
  expectedDigest: string

  @Column({type: 'text', comment: '조문 안의 인용 위치나 별표 행'})
  locator: string
}
