import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {ChatController} from './chat.controller'
import {ChatService} from './chat.service'

@Module({
  imports: [TypeOrmModule.forFeature([ProvisionChunk])],
  controllers: [ChatController],
  providers: [ChatService],
})
export class ChatModule {}
