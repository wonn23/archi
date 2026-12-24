import type {LegalChangeDetail, LegalChanges} from '@archi/types'
import {Controller, Get, Param} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {LegalChangeParamDto} from './dto/legal-change-param.dto'
import {LegalChangeDetailDto, LegalChangesDto} from './dto/legal-changes.dto'
import {LegalChangeService} from './legal-change.service'

@ApiTags('법령 개정')
@Controller('legal-changes')
export class LegalChangeController {
  constructor(private readonly legalChangeService: LegalChangeService) {}

  @Get()
  @ApiOperation({
    summary: '법령 개정 목록 조회',
    description:
      '매일 확인해 찾은 법령·조례의 새 버전과 바뀐 조문, 그 때문에 수치를 다시 확인해야 하는 건폐율·용적률 규칙을 돌려준다. 마지막 확인 일시와 확인하지 못한 법령·조례도 함께 준다. 조문의 글은 GET /legal-changes/{id}로 조회한다.',
  })
  @ApiOkResponse({type: LegalChangesDto})
  getLegalChanges(): Promise<LegalChanges> {
    return this.legalChangeService.getLegalChanges()
  }

  @Get(':id')
  @ApiOperation({
    summary: '개정된 조문의 옛 글과 새 글 조회',
    description:
      '개정 하나에서 바뀐 모든 조문의 앞 버전 글과 새 버전 글을 돌려준다.',
  })
  @ApiOkResponse({type: LegalChangeDetailDto})
  getLegalChange(
    @Param() {id}: LegalChangeParamDto,
  ): Promise<LegalChangeDetail> {
    return this.legalChangeService.getDetail(id)
  }
}
