import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LawOpenApiModule} from '@/legal/law-open-api/law-open-api.module'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {AnnexPageController} from './annex-page.controller'
import {AnnexPageService} from './annex-page.service'

@Module({
  imports: [TypeOrmModule.forFeature([LegalDocument]), LawOpenApiModule],
  controllers: [AnnexPageController],
  providers: [AnnexPageService],
})
export class AnnexModule {}
