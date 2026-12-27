import {Check, Column, Entity, PrimaryColumn, Unique} from 'typeorm'

@Entity({
  schema: 'bulk',
  name: 'job',
  comment:
    '이관 작업을 구간별로 나누고 재실행 시 대조할 입력 지문과 건수를 보관한다.',
})
@Unique('job_source_snapshot_codec_keyset_input_key', [
  'source',
  'snapshot',
  'codec',
  'keyset',
  'input',
])
@Check(
  'job_check',
  `((positions > 0) AND ((normal >= 0) AND (normal <= positions)))`,
)
export class BulkJob {
  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'job_pkey',
    comment: '이관 계획 버전',
  })
  version: string

  @PrimaryColumn({
    type: 'text',
    primaryKeyConstraintName: 'job_pkey',
    comment: '버전 안에서 작업을 구분하는 구간 코드',
  })
  part: string

  @Column({type: 'text', comment: '이관 원본의 식별 정보'})
  source: string

  @Column({type: 'text', comment: '작업 기준이 된 원본 스냅숏'})
  snapshot: string

  @Column({type: 'text', comment: '변환 코드와 기준 자료를 식별하는 지문'})
  codec: string

  @Column({type: 'text', comment: '구간에 포함된 원본 키와 위치 목록의 지문'})
  keyset: string

  @Column({type: 'text', comment: '구간에 입력된 전체 이관 계획의 지문'})
  input: string

  @Column({type: 'integer', comment: '처리해야 하는 원본 위치 수'})
  positions: number

  @Column({type: 'integer', comment: '격리 사유가 없는 원본 위치 수'})
  normal: number
}
