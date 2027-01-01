import type {ChatAnswer} from '@archi/types'
import {Body, Controller, HttpCode, Post, Req} from '@nestjs/common'
import {ApiOkResponse, ApiOperation, ApiTags} from '@nestjs/swagger'
import {ChatLimitService} from './chat-limit.service'
import {ChatService} from './chat.service'
import {ChatAnswerDto} from './dto/chat-answer.dto'
import {ChatRequestDto} from './dto/chat-request.dto'
import {toVisitorAddress, type VisitorRequest} from './utils/visitor-address'

/** 로그인 없이 여는 API라 질문 수를 ChatLimitService로 제한한다. */
@ApiTags('법규 질문')
@Controller('chat')
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly chatLimitService: ChatLimitService,
  ) {}

  @Post()
  @HttpCode(200)
  @ApiOperation({
    summary: '법규 질문에 근거 조문과 함께 답하기',
    description:
      '국가 법령, 행정규칙(고시·훈령 등), 대지를 관할하는 조례에서 질문에 맞는 조문을 찾아 답변 AI에 보내고, 답변과 근거 조문을 돌려준다. PNU로 관할 조례와 용도지역을 찾고, 용도지역과 입력한 건축계획을 AI에 함께 알려 준다. PNU와 주소는 AI에 보내지 않는다. 규칙으로 계산한 결과는 아직 답변에 쓰지 않는다. 한 사람이 1분에 3번, 하루에 20번까지 물을 수 있고 넘으면 429로 답한다.',
  })
  @ApiOkResponse({type: ChatAnswerDto})
  async answer(
    @Body() dto: ChatRequestDto,
    @Req() request: VisitorRequest,
  ): Promise<ChatAnswer> {
    return this.chatLimitService.run(toVisitorAddress(request), () =>
      this.chatService.answer(dto),
    )
  }
}
