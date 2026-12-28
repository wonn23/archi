import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {Module} from '@nestjs/common'
import {AnnexPageController} from './annex-page.controller'
import {AnnexPageService} from './annex-page.service'

@Module({
  imports: [LawOpenApiModule],
  controllers: [AnnexPageController],
  providers: [AnnexPageService],
})
export class AnnexModule {}
