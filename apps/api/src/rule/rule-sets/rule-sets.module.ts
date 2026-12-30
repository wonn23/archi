import {ReviewService} from '@/rule/review/review.service'
import {RuleModule} from '@/rule/rule.module'
import {Module} from '@nestjs/common'
import {RuleSetsController} from './rule-sets.controller'
import {RuleSetsService} from './rule-sets.service'

@Module({
  imports: [RuleModule],
  controllers: [RuleSetsController],
  providers: [RuleSetsService, ReviewService],
})
export class RuleSetsModule {}
