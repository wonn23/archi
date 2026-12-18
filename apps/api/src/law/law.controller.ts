import {Controller, Get, Query} from '@nestjs/common'
import {ApiOperation, ApiTags} from '@nestjs/swagger'
import {ConfigService} from '@nestjs/config'
import {NotFound} from 'fejl'
import {fetchJson} from '@/common/http/fetch-json'
import {LawConnectionError} from '@/common/errors/law.error'
import {LawSearchRequestDto} from '@/law/dto/law-search-request.dto'
import {EffectiveLawDetailDto} from '@/law/dto/effective-law-detail.dto'
import {type LawSearchItem, toLawStatusParam} from '@/law/utils/law'

const LAW_OPEN_DATA_URL = 'http://www.law.go.kr/DRF/lawSearch.do'

@ApiTags('법규')
@Controller('laws')
export class LawController {
  constructor(private readonly config: ConfigService) {}

  @Get()
  @ApiOperation({
    summary: '현행법령(시행일) 목록 조회',
    description: '법령을 조회한다.',
  })
  async getLawList(
    @Query() dto: LawSearchRequestDto,
  ): Promise<LawSearchItem[]> {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    NotFound.assert(key, 'key가 없습니다.')

    const params = new URLSearchParams({
      OC: key,
      target: 'eflaw',
      type: 'JSON',
      display: '100',
      query: dto.keyword,
      nw: toLawStatusParam(dto.statuses),
    })
    const url = `${LAW_OPEN_DATA_URL}?${params}`

    const response = await fetchJson(url, LawConnectionError)
    return (response as any).LawSearch.law
  }

  @Get(':id')
  @ApiOperation({
    summary: '현행법령(시행일) 본문 조회',
    description: '법령 본문을 조회한다.',
  })
  async getLaw(@Query() dto: EffectiveLawDetailDto) {
    const key = this.config.get<string>('OPEN_LAW_GO_KR_KEY')
    NotFound.assert(key, 'key가 없습니다.')

    const params = new URLSearchParams({
      OC: key,
      target: 'eflaw',
      type: 'JSON',
      ID: dto.lawId,
    })
    const url = `${LAW_OPEN_DATA_URL}?${params}`
    const response = await fetchJson(url, LawConnectionError)
    return response
  }
}
