import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {Module} from '@nestjs/common'
import {LawCollectorService} from './law-collector.service'
import {LawFileStoreService} from './law-file-store.service'

@Module({
  imports: [LawOpenApiModule],
  providers: [LawCollectorService, LawFileStoreService],
  exports: [LawCollectorService],
})
export class LawModule {}
