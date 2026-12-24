import {ChangeModule} from '@/legal/change/change.module'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {DocumentModule} from '@/legal/document/document.module'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LawOpenApiModule} from '@/legal/law-open-api/law-open-api.module'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LawSyncController} from './law-sync.controller'
import {LegalChangeCheckService} from './legal-change-check.service'
import {LegalChangeJobService} from './legal-change-job.service'
import {LegalSyncService} from './legal-sync.service'

@Module({
  imports: [
    LawOpenApiModule,
    DocumentModule,
    ChangeModule,
    TypeOrmModule.forFeature([
      LegalDocument,
      LegalSyncRun,
      RegulationLimitRule,
    ]),
  ],
  controllers: [LawSyncController],
  providers: [LegalSyncService, LegalChangeCheckService, LegalChangeJobService],
  exports: [LegalSyncService, LegalChangeJobService],
})
export class SyncModule {}
