import {Module} from '@nestjs/common'
import {RuleQueryService} from './rule-query.service'

@Module({
  providers: [RuleQueryService],
  exports: [RuleQueryService],
})
export class RuleModule {}
