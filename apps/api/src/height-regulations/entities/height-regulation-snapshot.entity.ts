import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({
  schema: 'ops',
  name: 'height_regulation_snapshot',
  comment:
    '높이 제한 검토에 필요한 조문의 마지막 조회 결과를 보관해 외부 조회 실패 시 사용한다.',
})
export class HeightRegulationSnapshot {
  @PrimaryColumn({
    primaryKeyConstraintName: 'PK_a90df4d3e971c71c064b8f33b1a',
    length: 128,
    comment:
      '조문을 가리키는 키(예: "law:건축법:60", "ordinance:경상북도 김천시")',
  })
  snapshotKey: string

  @Column({
    type: 'jsonb',
    comment:
      '법제처에서 마지막으로 받은 조문. 법제처가 응답하지 않을 때 대신 보여 준다',
  })
  payload: unknown

  @Column({type: 'timestamptz', comment: '법제처에서 받은 일시'})
  fetchedAt: Date
}
