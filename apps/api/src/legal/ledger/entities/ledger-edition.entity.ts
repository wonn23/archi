import {
  Column,
  Entity,
  ForeignKey,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerArtifact} from './ledger-artifact.entity'
import {LedgerWork} from './ledger-work.entity'

@Entity({
  schema: 'ledger',
  name: 'edition',
  comment: '동일 법규의 공포·시행 시점과 원문이 다른 판본을 구분한다.',
})
@Unique('edition_work_id_serial_scope_digest_key', [
  'workId',
  'serial',
  'scope',
  'digest',
])
@Unique('edition_id_work_id_key', ['id', 'workId'])
@ForeignKey(() => LedgerWork, ['workId'], ['id'], {
  name: 'edition_work_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerArtifact, ['artifactId'], ['id'], {
  name: 'edition_artifact_id_fkey',
  onDelete: 'RESTRICT',
})
@Index('edition_effective', ['workId', 'effective'])
export class LedgerEdition {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'edition_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '개별 법규 판본 ID',
  })
  id: string

  @Column({
    name: 'work_id',
    type: 'bigint',
    comment: '개정 전후에 공통으로 사용하는 법규 ID',
  })
  workId: string

  @Column({name: 'artifact_id', type: 'bigint', comment: '판본의 기준 원본 ID'})
  artifactId: string

  @Column({type: 'text', comment: '제공처가 부여한 판본 일련번호'})
  serial: string

  @Column({type: 'text', collation: 'C', comment: '해당 판본의 법규명'})
  title: string

  @Column({type: 'date', nullable: true, comment: '공포일'})
  issued: string | null

  @Column({type: 'date', nullable: true, comment: '판본에 표시된 시행일'})
  effective: string | null

  @Column({type: 'text', comment: '일부개정·타법개정 등 제개정 구분'})
  revision: string

  @Column({type: 'text', comment: '판본의 동일성을 확인하는 원본 지문'})
  digest: string

  @Column({type: 'text', comment: '판본을 확보하고 검증한 자료 범위'})
  scope: string
}
