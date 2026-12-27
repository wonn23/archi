import {Body, Controller, HttpCode, HttpException, Post} from '@nestjs/common'
import {
  IsInt,
  IsOptional,
  IsString,
  Length,
  Matches,
  Min,
  Max,
  IsDateString,
  ValidateIf,
} from 'class-validator'
import type {LegalSearchRequest, LegalSearchResponse} from '@archi/types'
import {SearchService} from './search.service'

export class DirectSearchDto implements LegalSearchRequest {
  @IsString() @Length(1, 200) @Matches(/[가-힣a-z0-9]/i) query: string
  @Matches(/^\d{4}-\d{2}-\d{2}$/) @IsDateString({strict: true}) asOf: string
  @IsOptional()
  @IsString()
  @Matches(/^(KR|[0-9]{7}|[가-힣 ]{2,40})$/)
  jurisdiction?: string | null
  @ValidateIf((_, v) => v !== undefined)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number
  @IsOptional() @IsString() @Length(1, 128) cursor?: string | null
}
@Controller('legal')
export class SearchController {
  constructor(private readonly service: SearchService) {}
  @Post('search')
  @HttpCode(200)
  search(@Body() request: DirectSearchDto): Promise<LegalSearchResponse> {
    return this.service.search(request).catch((error: unknown) => {
      if (error instanceof HttpException) throw error
      throw new HttpException(
        {
          error: {
            code: '원장접근불가',
            message: '검색 원장에 연결할 수 없습니다.',
            retryable: true,
          },
          nextCursor: null,
        },
        503,
      )
    })
  }
}
