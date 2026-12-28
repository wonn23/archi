import {ReviewSiteModule} from '@/common/review/review-site.module'
import {RuleModule} from '@/rule/rule.module'
import {Module} from '@nestjs/common'
import {OpenSpaceController} from './open-space.controller'
import {OpenSpaceService} from './open-space.service'

@Module({
  imports: [ReviewSiteModule, RuleModule],
  controllers: [OpenSpaceController],
  providers: [OpenSpaceService],
})
export class OpenSpaceModule {}
