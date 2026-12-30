import {Controller, Logger, OnModuleInit} from '@nestjs/common'
import {ChatService} from './chat.service'

@Controller('chat')
export class ChatController implements OnModuleInit {
  private readonly logger = new Logger(ChatController.name)

  constructor(private readonly chatService: ChatService) {}

  async onModuleInit() {
    await this.chatService.intit()
    this.logger.log('Chat Service initialized')
  }
}
