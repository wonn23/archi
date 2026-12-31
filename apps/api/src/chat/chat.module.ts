import {Module} from '@nestjs/common'
import {ReviewSiteModule} from '@/common/review/review-site.module'
import {LawModule} from '@/law/law.module'
import {AnswerModelService} from './answer-model.service'
import {ChatLimitService} from './chat-limit.service'
import {ChatController} from './chat.controller'
import {ChatService} from './chat.service'

@Module({
  imports: [LawModule, ReviewSiteModule],
  controllers: [ChatController],
  providers: [ChatService, ChatLimitService, AnswerModelService],
})
export class ChatModule {}
