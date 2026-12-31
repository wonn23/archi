import {Module} from '@nestjs/common'
import {EmbeddingService} from './embedding.service'

/** 법 조각(law)과 사용자 질문(chat)이 함께 쓴다. */
@Module({
  providers: [EmbeddingService],
  exports: [EmbeddingService],
})
export class EmbeddingModule {}
