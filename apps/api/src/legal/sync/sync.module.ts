import {ChangeModule} from '@/legal/change/change.module'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {DocumentModule} from '@/legal/document/document.module'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LawOpenApiModule} from '@/legal/law-open-api/law-open-api.module'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalChangeJobService} from './legal-change-job.service'
import {LegalSyncService} from './legal-sync.service'
import {SyncTargetService} from './sync-target.service'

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
  providers: [SyncTargetService, LegalSyncService, LegalChangeJobService],
  exports: [SyncTargetService, LegalSyncService, LegalChangeJobService],
})
export class SyncModule {}
