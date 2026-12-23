import {Law} from '@/law/entities/laws.entity'
import {LawModule} from '@/law/law.module'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {OrdinanceModule} from '@/ordinance/ordinance.module'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalProvisionService} from './legal-provision.service'
import {ProvisionRevisionService} from './provision-revision.service'

@Module({
  imports: [
    LawModule,
    OrdinanceModule,
    TypeOrmModule.forFeature([LegalProvision, Law, Ordinance]),
  ],
  providers: [LegalProvisionService, ProvisionRevisionService],
  exports: [LegalProvisionService, ProvisionRevisionService],
})
export class LegalProvisionModule {}
