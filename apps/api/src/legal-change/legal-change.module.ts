import {Law} from '@/law/entities/laws.entity'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {LegalProvisionModule} from '@/legal-provision/legal-provision.module'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {SlackModule} from '@/slack/slack.module'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalChange} from './entities/legal-change.entity'
import {LegalSyncRun} from './entities/legal-sync-run.entity'
import {LegalChangeCheckService} from './legal-change-check.service'
import {LegalChangeJobService} from './legal-change-job.service'
import {LegalChangeNotifierService} from './legal-change-notifier.service'
import {LegalChangeController} from './legal-change.controller'
import {LegalChangeService} from './legal-change.service'

@Module({
  imports: [
    LegalProvisionModule,
    SlackModule,
    TypeOrmModule.forFeature([
      LegalChange,
      LegalSyncRun,
      LegalProvision,
      Law,
      Ordinance,
      RegulationLimitRule,
    ]),
  ],
  controllers: [LegalChangeController],
  providers: [
    LegalChangeCheckService,
    LegalChangeService,
    LegalChangeNotifierService,
    LegalChangeJobService,
  ],
  exports: [LegalChangeJobService],
})
export class LegalChangeModule {}
