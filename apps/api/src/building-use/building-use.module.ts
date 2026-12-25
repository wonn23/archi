import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {ReviewSiteModule} from '@/common/review/review-site.module'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {BuildingUseController} from './building-use.controller'
import {BuildingUseService} from './building-use.service'

@Module({
  imports: [
    ReviewSiteModule,
    TypeOrmModule.forFeature([LegalDocument, LegalProvision]),
  ],
  controllers: [BuildingUseController],
  providers: [BuildingUseService],
})
export class BuildingUseModule {}
