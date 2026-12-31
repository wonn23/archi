import {Module} from '@nestjs/common'
import {ReviewSiteModule} from '@/common/review/review-site.module'
import {LawModule} from '@/law/law.module'
import {AnswerModelService} from './answer-model.service'
import {ChatController} from './chat.controller'
import {ChatService} from './chat.service'

// 호출 제한이 없어 운영에서 열면 누구나 답변 AI를 부를 수 있다. 환경 파일처럼 NODE_ENV가 없으면 development로 본다
const isDevelopment = (process.env.NODE_ENV || 'development') === 'development'

@Module({
  imports: [LawModule, ReviewSiteModule],
  controllers: isDevelopment ? [ChatController] : [],
  providers: [ChatService, AnswerModelService],
})
export class ChatModule {}
