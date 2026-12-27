import {
  Check,
  Column,
  Entity,
  ForeignKey,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm'
import {LedgerCrawl} from './ledger-crawl.entity'

@Entity({
  schema: 'ledger',
  name: 'artifact',
  comment:
    '수집한 원문 응답과 첨부파일을 바이트 단위로 보존해 판본 검증에 사용한다.',
})
@Check('artifact_check', `(digest = encode(sha256(payload), 'hex'::text))`)
@Unique('artifact_crawl_id_locator_digest_key', [
  'crawlId',
  'locator',
  'digest',
])
@ForeignKey(() => LedgerCrawl, ['crawlId'], ['id'], {
  name: 'artifact_crawl_id_fkey',
  onDelete: 'RESTRICT',
})
export class LedgerArtifact {
  @PrimaryGeneratedColumn('identity', {
    type: 'bigint',
    primaryKeyConstraintName: 'artifact_pkey',
    generatedIdentity: 'ALWAYS',
    comment: '수집 원본 ID',
  })
  id: string

  @Column({
    name: 'crawl_id',
    type: 'bigint',
    comment: '이 자료를 확보한 수집 회차 ID',
  })
  crawlId: string

  @Column({type: 'text', comment: '한 회차 안에서 원본을 구분하는 위치'})
  locator: string

  @Column({type: 'text', comment: '원본 바이트의 SHA-256 지문'})
  digest: string

  @Column({type: 'text', comment: '자료를 가져온 출처 주소'})
  uri: string

  @Column({type: 'timestamptz', comment: '원본을 확보한 시각'})
  fetched: Date

  @Column({type: 'text', comment: '원본의 미디어 유형'})
  media: string

  @Column({type: 'jsonb', comment: '응답 및 파일에 관한 부가 정보'})
  meta: unknown

  @Column({type: 'bytea', comment: '수집 당시 원본 바이트'})
  payload: Buffer
}
