import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpException,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common'
import {Type} from 'class-transformer'
import {
  IsDefined,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  ValidateNested,
} from 'class-validator'
import {DataSource} from 'typeorm'
import type {
  HistoryRequest,
  HistorySnapshot,
  HistoryExport,
  LegalReviewRequest,
} from '@archi/types'
import {ReviewDto} from '@/legal/review/review.controller'
import {loadCatalog} from '@/legal/review/catalog'
import {explore} from '@/legal/review/explore'

import {freshness, supplement} from './supplement'

/** 저장한 기록을 이어서 검토할 수 있는 탐색 버전 */
const ENGINE = 'S5-A-v4'

export class StartDto implements HistoryRequest {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ReviewDto)
  input!: ReviewDto
  @IsOptional() @IsString() @Matches(/^[가-힣a-zA-Z0-9_-]{1,80}$/) projectKey?:
    string | null
}

const fail = (status: number, message: string): never => {
  throw new HttpException(
    {error: {code: '검토이력', message, retryable: status >= 500}},
    status,
  )
}
const canonical = (dto: LegalReviewRequest) => {
  const {nodeBudget, ...input} = dto
  return {input, nodeBudget}
}
const read = `SELECT id "runId",project_key "projectKey",temporary_key "temporaryKey",expires_at "expiresAt",
 created_at "createdAt",known_at "knownAt",generation_id::int "generationId",as_of::text "asOf",
 catalog,catalog_hash "catalogHash",engine,input->'data' input,input_digest "inputDigest",versions,
 token "holdDigest",jsonb_array_length(epochs) "holdCount",state,step,result,
 coalesce(expires_at<=clock_timestamp(),false) expired,
 state<>'저장완료' AND engine=$2 AND EXISTS(SELECT FROM stage.history_stamp s WHERE s.token=v.token AND s.versions=v.versions AND s.generation=v.generation_id AND s.catalog=v.catalog_hash) resumable
 FROM ledger.review v WHERE id=$1`
const conflict = () =>
  fail(
    409,
    '입력이나 검토 기준이 바뀌었거나 저장이 끝났습니다. 새 검토를 시작하세요.',
  )
const storage = (error: {code?: string}) =>
  error.code === '40001'
    ? conflict()
    : fail(503, '저장 실패. 원래 실행 번호로 다시 조회하세요.')
@Controller('legal/history')
export class HistoryController {
  constructor(private readonly db: DataSource) {}
  @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string): Promise<HistorySnapshot> {
    const [record]: (HistorySnapshot & {expired: boolean})[] =
      await this.db.query(read, [id, ENGINE])
    if (!record) return fail(404, '검토 기록이 없습니다.')
    const {expired, ...snapshot} = record
    return expired ? fail(410, '임시 보관 기한이 지났습니다.') : snapshot
  }
  @Post()
  @HttpCode(200)
  async start(@Body() dto: StartDto): Promise<HistorySnapshot> {
    const {projectKey = null, input: request} = dto
    const {input} = canonical(request)
    if (input.previousRunId != null) {
      if (
        !/^[a-f0-9]{8}(-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(
          input.previousRunId,
        ) ||
        !input.changeReason?.trim()
      )
        return fail(400, '이전 실행 번호와 변경 사유를 확인하세요.')
      const prior = await this.get(input.previousRunId)
      if (prior.projectKey !== projectKey) return conflict()
    }
    const [stamp] = await this.db.query('SELECT token FROM stage.history_stamp')
    if (!stamp) return fail(503, '검증 세대를 확인하세요.')
    const state = await freshness(this.db, input.jurisdiction)
    const [row]: {id: string}[] = await this.db
      .query(
        `INSERT INTO ledger.review(project_key,temporary_key,expires_at,generation_id,as_of,known_at,catalog,catalog_hash,versions,input,input_digest,engine,token,epochs)
 SELECT $1::text,CASE WHEN $1 IS NULL THEN gen_random_uuid() END,CASE WHEN $1 IS NULL THEN clock_timestamp()+interval '30 days' END,generation,$2::date,known_at,name,catalog,versions,
 jsonb_build_object('freshness',$5::jsonb,'data',$3::jsonb,'source','사용자 입력','unit','㎡','confirmation','미확인','at',clock_timestamp()),
 encode(sha256(convert_to(($3::jsonb)::text,'UTF8')),'hex'),$4,token,epochs FROM stage.history_stamp WHERE token=$6 RETURNING id`,
        [projectKey, input.asOf, input, ENGINE, state, stamp.token],
      )
      .catch(storage)
    return row ? this.get(row.id) : fail(503, '검증 세대를 확인하세요.')
  }
  @Post(':id/resume')
  @HttpCode(200)
  async resume(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: StartDto,
  ): Promise<HistorySnapshot> {
    const {input: request, projectKey = null} = dto
    const prior = await this.get(id)
    const {input, nodeBudget} = canonical(request)
    if (!prior.resumable || prior.projectKey !== projectKey) return conflict()
    const data = await loadCatalog(this.db)
    if (!data || data.generationId !== prior.generationId) return conflict()
    const visited = prior.result?.progress.visited ?? 0
    // 저장한 진행점과 대기 경로가 일치할 때만 고정된 탐색 순서를 재생한다.
    if (prior.result) {
      const [checkpoint] = await this.db.query(
        `SELECT NOT EXISTS(
          SELECT value FROM jsonb_array_elements(v.result->'pendingPaths')
          EXCEPT SELECT f.pending FROM ledger.frontier f JOIN ledger.finding i ON f.finding_id=i.id
          WHERE i.review_id=v.id AND i.context->>0=v.step::text
        ) ok FROM ledger.review v WHERE v.id=$1 AND step=$2`,
        [id, prior.step],
      )
      if (!checkpoint?.ok) return conflict()
    }
    const result = explore(data, {
      ...prior.input,
      nodeBudget: visited + (nodeBudget ?? 200),
    })
    if (result.progress.remaining && result.progress.visited <= visited)
      return fail(
        503,
        '탐색 진행이 멈췄습니다. 저장된 미완료 경로를 확인하세요.',
      )
    result.runId = id
    const [frozen] = await this.db.query(
      "SELECT input->'freshness' snapshot FROM ledger.review WHERE id=$1",
      [id],
    )
    await supplement(this.db, prior.input, result, frozen.snapshot)
    const rows = await this.db
      .query(
        `UPDATE ledger.review SET state=$2,result=$3,step=step+1 WHERE id=$1 AND step=$4 AND input->'data'=$5::jsonb RETURNING id`,
        [
          id,
          result.progress.remaining ? '중단' : '저장완료',
          result,
          prior.step,
          input,
        ],
      )
      .catch(storage)
    if (!rows[1]) return conflict()
    return this.get(id)
  }
  @Get(':id/export')
  async export(@Param('id', ParseUUIDPipe) id: string): Promise<HistoryExport> {
    const {result, state} = await this.get(id)
    if (!result || state !== '저장완료')
      return fail(409, '저장이 끝나지 않았습니다.')
    const groups = result.items
      .map(({label, branches}) => ({label, branches}))
      .concat({label: '추가 경로', branches: result.routes})
    return {
      runId: id,
      ...(result.supplement ? {supplement: result.supplement} : {}),
      rows: groups.flatMap(({label, branches}) =>
        branches.flatMap(({key, zone, use, evidence}) =>
          evidence.map((ground) => ({
            runId: id,
            topic: label,
            branch: JSON.stringify([key, zone, use]),
            ground,
          })),
        ),
      ),
    }
  }
}
