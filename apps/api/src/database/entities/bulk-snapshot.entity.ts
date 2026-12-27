import {Column, Entity, PrimaryColumn} from 'typeorm'

@Entity({
  schema: 'bulk',
  name: 'snapshot',
  comment: '이관 계획 버전별로 확정한 원본과 변환 기준을 보관한다.',
})
export class BulkSnapshot {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'snapshot_pkey',
    comment: '고정한 이관 계획 버전',
  })
  version: string

  @Column({type: 'jsonb', comment: '원본·변환기·기준 자료의 검증 정보'})
  info: unknown

  @Column({
    type: 'timestamptz',
    default: () => 'clock_timestamp()',
    comment: '이관 기준을 고정한 시각',
  })
  frozen: Date
}
