import {Controller, Get} from '@nestjs/common'

@Controller()
export class AppController {
  constructor() {}

  @Get()
  async health() {
    return '서버가 동작 중입니다.'
  }
}
