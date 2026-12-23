import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({name: 'height_regulation_snapshot'})
export class HeightRegulationSnapshot {
  @PrimaryColumn({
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
