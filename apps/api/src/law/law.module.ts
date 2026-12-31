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
import {LawChunkController} from './law-chunk.controller'
import {LawChunkService} from './law-chunk.service'
import {EmbeddingModule} from '@/embedding/embedding.module'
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

// 임베딩 결과를 확인하는 API라 운영에서는 열지 않는다. 환경 파일처럼 NODE_ENV가 없으면 development로 본다
const isDevelopment = (process.env.NODE_ENV || 'development') === 'development'

@Module({
  imports: [
    EmbeddingModule,
    LawOpenApiModule,
    VworldModule,
    LawQueryModule,
    TypeOrmModule.forFeature([Law, ProvisionText, ProvisionChunk]),
  ],
  controllers: isDevelopment ? [LawController, LawChunkController] : [],
  providers: [
    ...COLLECTORS,
    LawStoreService,
    LawFileStoreService,
    AnnexParserService,
    EmbedLawsService,
    LawChunkService,
  ],
  exports: [
    ...COLLECTORS,
    LawFileStoreService,
    AnnexParserService,
    EmbedLawsService,
    LawChunkService,
  ],
})
export class LawModule {}
