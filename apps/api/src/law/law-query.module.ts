import {Module} from '@nestjs/common'
import {LawQueryService} from './law-query.service'

@Module({
  providers: [LawQueryService],
  exports: [LawQueryService],
})
export class LawQueryModule {}
