import {Module} from '@nestjs/common'
import {VworldModule} from '@/vworld/vworld.module'
import {ReviewSiteService} from './review-site.service'

@Module({
  imports: [VworldModule],
  providers: [ReviewSiteService],
  exports: [ReviewSiteService],
})
export class ReviewSiteModule {}
