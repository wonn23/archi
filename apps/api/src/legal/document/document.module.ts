import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LegalDocument} from './entities/legal-document.entity'
import {LegalProvision} from './entities/legal-provision.entity'
import {LegalDocumentService} from './legal-document.service'
import {ProvisionRevisionService} from './provision-revision.service'

@Module({
  imports: [TypeOrmModule.forFeature([LegalDocument, LegalProvision])],
  providers: [LegalDocumentService, ProvisionRevisionService],
  exports: [LegalDocumentService, ProvisionRevisionService],
})
export class DocumentModule {}
