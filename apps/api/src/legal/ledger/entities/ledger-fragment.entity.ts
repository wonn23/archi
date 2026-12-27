import {
  Check,
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerEdition} from './ledger-edition.entity'
import {LedgerUnit} from './ledger-unit.entity'

@Entity({
  schema: 'ledger',
  name: 'fragment',
  comment:
    '법규 판본에서 조문·항·호·별표 등 인용할 수 있는 원문 단위를 저장한다.',
})
@Check(
  'fragment_check',
  `(digest = encode(sha256(convert_to(body, 'UTF8'::name)), 'hex'::text))`,
)
@Unique('fragment_edition_id_path_key', ['editionId', 'path'])
@Unique('fragment_id_unit_id_key', ['id', 'unitId'])
@Unique('fragment_id_edition_id_key', ['id', 'editionId'])
@ForeignKey(() => LedgerEdition, ['editionId', 'workId'], ['id', 'workId'], {
  name: 'fragment_edition_id_work_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerUnit, ['unitId', 'workId'], ['id', 'workId'], {
  name: 'fragment_unit_id_work_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(
  () => LedgerFragment,
  ['parentId', 'editionId'],
  ['id', 'editionId'],
  {name: 'fragment_parent_id_edition_id_fkey', onDelete: 'RESTRICT'},
)
@Index('fragment_unit', ['unitId', 'editionId'])
@Index('fragment_parent', ['parentId'])
export class LedgerFragment {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'fragment_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '특정 판본의 조문 조각 ID',
  })
  id: string

  @Column({name: 'work_id', type: 'bigint', comment: '소속 법규 ID'})
  workId: string

  @Column({
    name: 'edition_id',
    type: 'bigint',
    comment: '본문을 가져온 판본 ID',
  })
  editionId: string

  @Column({
    name: 'unit_id',
    type: 'bigint',
    comment: '판본 간 비교에 사용하는 조문 단위 ID',
  })
  unitId: string

  @Column({
    name: 'parent_id',
    type: 'bigint',
    nullable: true,
    comment: '같은 판본의 상위 조문 조각 ID',
  })
  parentId: string | null

  @Column({type: 'text', comment: '조·항·호 등 조문을 찾는 경로'})
  path: string

  @Column({type: 'text', comment: '조·항·별표 등 본문의 구조 유형'})
  kind: string

  @Column({type: 'text', comment: '조각에 해당하는 원문'})
  body: string

  @Column({type: 'text', comment: '원본에서 이 내용을 찾을 수 있는 위치'})
  locator: string

  @Column({type: 'text', comment: '본문의 SHA-256 지문'})
  digest: string

  @Column({type: 'boolean', comment: '해당 판본에서 삭제 표시된 조문인지 여부'})
  deleted: boolean
}
