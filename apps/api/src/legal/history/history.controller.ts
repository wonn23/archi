import {
  Body,
  Controller,
  Get,
  HttpCode,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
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
import type {HistoryRequest, HistorySnapshot, HistoryExport} from '@archi/types'
import {LegalSchemaGuard} from '@/legal/integrated/legal-schema.guard'
import {ReviewDto} from '@/legal/review/review.controller'
import {HistoryService, fail} from './history.service'
export class StartDto implements HistoryRequest {
  @IsDefined()
  @IsObject()
  @ValidateNested()
  @Type(() => ReviewDto)
  input!: ReviewDto
  @IsOptional() @IsString() @Matches(/^[가-힣a-zA-Z0-9_-]{1,80}$/) projectKey?:
    string | null
}

@Controller('legal/history')
@UseGuards(LegalSchemaGuard)
export class HistoryController {
  private readonly history: HistoryService
  constructor(db: DataSource) {
    this.history = new HistoryService(db)
  }
  @Get(':id')
  async get(@Param('id', ParseUUIDPipe) id: string): Promise<HistorySnapshot> {
    return this.history.get(id)
  }
  @Post()
  @HttpCode(200)
  async start(@Body() dto: StartDto): Promise<HistorySnapshot> {
    return this.history.start(dto)
  }
  @Post(':id/resume')
  @HttpCode(200)
  async resume(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: StartDto,
  ): Promise<HistorySnapshot> {
    return this.history.resume(id, dto)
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
