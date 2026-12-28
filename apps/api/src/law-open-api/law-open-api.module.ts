import {Module} from '@nestjs/common'
import {AdministrativeRuleApiController} from './administrative-rule-api.controller'
import {AdministrativeRuleApiClient} from './administrative-rule-api.client'
import {InterpretationApiController} from './interpretation-api.controller'
import {InterpretationApiClient} from './interpretation-api.client'
import {LawApiController} from './law-api.controller'
import {LawFileService} from './law-file.service'
import {LawApiClient} from './law-api.client'
import {OrdinanceApiController} from './ordinance-api.controller'
import {OrdinanceApiClient} from './ordinance-api.client'

@Module({
  controllers: [
    LawApiController,
    OrdinanceApiController,
    AdministrativeRuleApiController,
    InterpretationApiController,
  ],
  providers: [
    LawApiClient,
    LawFileService,
    OrdinanceApiClient,
    AdministrativeRuleApiClient,
    InterpretationApiClient,
  ],
  exports: [
    LawApiClient,
    LawFileService,
    OrdinanceApiClient,
    AdministrativeRuleApiClient,
    InterpretationApiClient,
  ],
})
export class LawOpenApiModule {}
