import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {VworldModule} from '@/vworld/vworld.module'
import {NorthSunlightReviewController} from './north-sunlight-review.controller'
import {NorthSunlightReviewService} from './north-sunlight-review.service'

@Module({
  imports: [VworldModule, TypeOrmModule.forFeature([BuildingOrdinanceClause])],
  controllers: [NorthSunlightReviewController],
  providers: [NorthSunlightReviewService],
})
export class NorthSunlightReviewModule {}
