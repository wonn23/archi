import {isSameAnnexNumber} from '@/common/utils/annex-number'
import {Controller, Get, NotFoundException, Query} from '@nestjs/common'
import {EmbedLawsService} from './embed-laws.service'
import {ApiOperation, ApiTags} from '@nestjs/swagger'

@ApiTags('embed')
@Controller('law')
export class LawController {
  constructor(private readonly embedLawsService: EmbedLawsService) {}

  @Get('ids')
  @ApiOperation({summary: '시행 중인 법의 번호와 이름'})
  async ids() {
    const test = await this.embedLawsService.findCurrentLawIdsNames()
    console.log(test)
    return test
  }

  @Get('current')
  @ApiOperation({summary: '시행중인 현행법'})
  async test() {
    const test = await this.embedLawsService.findEmbedTargets({
      name: '국토의 계획 및 이용에 관한 법률 시행령',
    })
    console.log(test)
    return test
  }

  @Get('annex')
  async testAnnex(@Query('name') name: string, @Query('path') path: string) {
    const target = await this.embedLawsService.findEmbedTargets({name})
    if (!target) throw new NotFoundException('시행 중인 법을 찾지 못했습니다')

    const provisions = target.provisions.filter((p) =>
      isSameAnnexNumber(p.path, path),
    )
    if (!provisions.length)
      throw new NotFoundException(`${path}를 찾지 못했습니다`)

    const [annex] = await this.embedLawsService.parseAnnexes({
      ...target,
      provisions,
    })
    return annex
  }
}
