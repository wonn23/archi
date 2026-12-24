import {DocumentModule} from '@/legal/document/document.module'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalChange} from './entities/legal-change.entity'
import {LegalSyncRun} from './entities/legal-sync-run.entity'
import {LegalChangeNotifierService} from './legal-change-notifier.service'
import {LegalChangeRecorderService} from './legal-change-recorder.service'
import {LegalChangeController} from './legal-change.controller'
import {LegalChangeQueryService} from './legal-change-query.service'
import {SlackService} from './slack.service'

@Module({
  imports: [
    DocumentModule,
    TypeOrmModule.forFeature([
      LegalChange,
      LegalSyncRun,
      LegalDocument,
      LegalProvision,
      RegulationLimitRule,
    ]),
  ],
  controllers: [LegalChangeController],
  providers: [
    LegalChangeRecorderService,
    LegalChangeQueryService,
    LegalChangeNotifierService,
    SlackService,
  ],
  exports: [LegalChangeRecorderService, LegalChangeNotifierService],
})
export class ChangeModule {}
