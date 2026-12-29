import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {VworldModule} from '@/vworld/vworld.module'
import {Module} from '@nestjs/common'
import {AdministrativeRuleCollectorService} from './administrative-rule-collector.service'
import {LawCollectorService} from './law-collector.service'
import {LawFileStoreService} from './law-file-store.service'
import {LawLinkCollectorService} from './law-link-collector.service'
import {LawStoreService} from './law-store.service'
import {OrdinanceCollectorService} from './ordinance-collector.service'

const COLLECTORS = [
  LawCollectorService,
  AdministrativeRuleCollectorService,
  OrdinanceCollectorService,
  LawLinkCollectorService,
]

@Module({
  imports: [LawOpenApiModule, VworldModule],
  providers: [...COLLECTORS, LawStoreService, LawFileStoreService],
  exports: [...COLLECTORS, LawFileStoreService],
})
export class LawModule {}
