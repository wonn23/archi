import type {LegalChangeDetail, LegalChanges} from '@archi/types'
import {Controller, Get, Param} from '@nestjs/common'
import {
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger'
import {LegalChangeParamDto} from './dto/legal-change-param.dto'
import {LegalChangeDetailDto, LegalChangesDto} from './dto/legal-changes.dto'
import {LegalChangesService} from './legal-changes.service'

@ApiTags('법령 개정')
@Controller('/legal-changes')
export class LegalChangesController {
  constructor(private readonly legalChangesService: LegalChangesService) {}

  @Get()
  @ApiOperation({
    summary: '법령·조례 개정 목록과 마지막 확인 결과 조회',
    description:
      '저장된 버전을 시행 순서로 바로 앞 버전과 비교해 바뀐 조와 별표를 돌려준다. 그 조문을 근거로 쓰거나 저장된 연계로 이어진 규칙 묶음 가운데 아직 재확인하지 않은 것도 함께 준다. 규칙의 값은 자동으로 고치지 않는다. 법제처는 부르지 않는다.',
  })
  @ApiOkResponse({type: LegalChangesDto})
  async getChanges(): Promise<LegalChanges> {
    return this.legalChangesService.getChanges()
  }

  @Get('/:id')
  @ApiOperation({
    summary: '개정 하나의 옛 조문과 새 조문 조회',
    description: '바뀐 조와 별표의 앞 버전 글과 새 버전 글을 돌려준다.',
  })
  @ApiOkResponse({type: LegalChangeDetailDto})
  @ApiNotFoundResponse({description: '개정 기록이 없음'})
  async getDetail(
    @Param() dto: LegalChangeParamDto,
  ): Promise<LegalChangeDetail> {
    const {id} = dto
    return this.legalChangesService.getDetail(id)
  }
}
