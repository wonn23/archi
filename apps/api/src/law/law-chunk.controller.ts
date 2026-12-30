import {EmbeddingService} from '@/embedding/embedding.service'
import {
  ChunkSearchRequestDto,
  ChunkStatusDto,
  FoundChunkDto,
} from '@/law/dto/chunk-search.dto'
import {Controller, Get, Query} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {sumBy} from 'lodash'
import {LawChunkService} from './law-chunk.service'

/** 임베딩 결과를 눈으로 확인하는 API. 개발 서버에서만 연다(law.module.ts). */
@ApiTags('embed')
@Controller('law/chunks')
export class LawChunkController {
  constructor(
    private readonly lawChunkService: LawChunkService,
    private readonly embeddingService: EmbeddingService,
  ) {}

  @Get('search')
  @ApiOperation({summary: '질문과 비슷한 법 조각 찾기(개발용)'})
  @ApiOkResponse({type: [FoundChunkDto]})
  async search(
    @Query() query: ChunkSearchRequestDto,
  ): Promise<FoundChunkDto[]> {
    const found = await this.lawChunkService.search(query)
    return found.map((item, index) => ({rank: index + 1, ...item}))
  }

  @Get('status')
  @ApiOperation({summary: '저장한 법 조각의 상태(개발용)'})
  @ApiOkResponse({type: ChunkStatusDto})
  async status(): Promise<ChunkStatusDto> {
    const laws = await this.lawChunkService.findStatus()
    return {
      currentModel: this.embeddingService.model,
      chunkCount: sumBy(laws, 'chunkCount'),
      laws,
    }
  }
}
