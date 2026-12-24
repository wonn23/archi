import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {ReviewSiteModule} from '@/common/review/review-site.module'
import {SetbackRule} from './entities/setback-rule.entity'
import {SetbackController} from './setback.controller'
import {SetbackService} from './setback.service'

@Module({
  imports: [ReviewSiteModule, TypeOrmModule.forFeature([SetbackRule])],
  controllers: [SetbackController],
  providers: [SetbackService],
})
export class SetbackModule {}
