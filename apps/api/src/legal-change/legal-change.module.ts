import {Law} from '@/law/entities/laws.entity'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {LegalProvisionModule} from '@/legal-provision/legal-provision.module'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalChange} from './entities/legal-change.entity'
import {LegalSyncRun} from './entities/legal-sync-run.entity'
import {LegalChangeCheckService} from './legal-change-check.service'
import {LegalChangeController} from './legal-change.controller'
import {LegalChangeService} from './legal-change.service'

@Module({
  imports: [
    LegalProvisionModule,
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
  providers: [LegalChangeCheckService, LegalChangeService],
  exports: [LegalChangeCheckService],
})
export class LegalChangeModule {}
