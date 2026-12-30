import {LawOpenApiModule} from '@/law-open-api/law-open-api.module'
import {VworldModule} from '@/vworld/vworld.module'
import {Module} from '@nestjs/common'
import {AdministrativeRuleCollectorService} from './administrative-rule-collector.service'
import {LawCollectorService} from './law-collector.service'
import {LawFileStoreService} from './law-file-store.service'
import {LawLinkCollectorService} from './law-link-collector.service'
import {LawStoreService} from './law-store.service'
import {OrdinanceCollectorService} from './ordinance-collector.service'
import {AnnexParserService} from './annex-parser.service'
import {EmbedLawsService} from './embed-laws.service'
import {TypeOrmModule} from '@nestjs/typeorm'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {ProvisionChunk} from '@/law/entities/provision-chunk.entity'
import {LawQueryModule} from './law-query.module'
import {LawController} from './law.controller'
import {Law} from '@/law/entities/law.entity'

const COLLECTORS = [
  LawCollectorService,
  AdministrativeRuleCollectorService,
  OrdinanceCollectorService,
  LawLinkCollectorService,
]

@Module({
  imports: [
    LawOpenApiModule,
    VworldModule,
    LawQueryModule,
    TypeOrmModule.forFeature([Law, ProvisionText, ProvisionChunk]),
  ],
  controllers: [LawController],
  providers: [
    ...COLLECTORS,
    LawStoreService,
    LawFileStoreService,
    AnnexParserService,
    EmbedLawsService,
  ],
  exports: [...COLLECTORS, LawFileStoreService],
})
export class LawModule {}
