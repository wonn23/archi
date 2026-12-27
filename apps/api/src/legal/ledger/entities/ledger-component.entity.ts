import {Check, Column, Entity, ForeignKey, PrimaryColumn} from 'typeorm'
import {LedgerArtifact} from './ledger-artifact.entity'
import {LedgerEdition} from './ledger-edition.entity'

@Entity({
  schema: 'ledger',
  name: 'component',
  comment:
    '법규 판본을 구성하는 본문·첨부별로 원본 확보와 검증 상태를 기록한다.',
})
@Check(
  'component_state_check',
  `(state = ANY (ARRAY['확인완료'::text, '미확인'::text, '미확보'::text, '목록불명'::text, '정정후보'::text]))`,
)
@Check(
  'component_check',
  `((state <> '확인완료'::text) OR (artifact_id IS NOT NULL))`,
)
@ForeignKey(() => LedgerEdition, ['editionId'], ['id'], {
  name: 'component_edition_id_fkey',
  onDelete: 'RESTRICT',
})
@ForeignKey(() => LedgerArtifact, ['artifactId'], ['id'], {
  name: 'component_artifact_id_fkey',
  onDelete: 'RESTRICT',
})
export class LedgerComponent {
  @PrimaryColumn({
    name: 'edition_id',
    type: 'bigint',
    primaryKeyConstraintName: 'component_pkey',
    comment: '구성 자료가 속한 법규 판본 ID',
  })
  editionId: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'component_pkey',
    comment: '판본 안에서 구성 자료를 구분하는 위치',
  })
  locator: string

  @Column({type: 'text', comment: '저장 응답·HWP·HTML 등 자료 종류'})
  kind: string

  @Column({type: 'boolean', comment: '해당 판본의 검증에 필수인지 여부'})
  required: boolean

  @Column({
    type: 'text',
    comment: '확인완료·미확인·미확보·목록불명·정정후보 중 구성 자료의 상태',
  })
  state: string

  @Column({
    name: 'artifact_id',
    type: 'bigint',
    nullable: true,
    comment: '확보한 원본 ID. 미확보 위치는 비어 있을 수 있다',
  })
  artifactId: string | null
}
