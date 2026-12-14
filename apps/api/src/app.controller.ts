import {Controller, Get} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'

@ApiTags('서버 상태')
@Controller()
export class AppController {
  @Get()
  @ApiOperation({
    summary: '서버 동작 확인',
    description:
      '서버 주소(/)로 들어오면 동작 중 문구를 돌려준다. /api 접두사를 붙이지 않는다(main.ts의 setGlobalPrefix exclude). 배포 플랫폼(Render)의 Health Check Path로도 쓴다.',
  })
  @ApiOkResponse({description: '서버가 동작 중입니다.'})
  health(): string {
    return '서버가 동작 중입니다.'
  }
}
