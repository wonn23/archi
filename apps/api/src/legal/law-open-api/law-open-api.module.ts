import {Module} from '@nestjs/common'
import {InterpretationController} from './interpretation.controller'
import {InterpretationService} from './interpretation.service'
import {LawController} from './law.controller'
import {LawService} from './law.service'
import {OrdinanceController} from './ordinance.controller'
import {OrdinanceService} from './ordinance.service'

@Module({
  controllers: [LawController, OrdinanceController, InterpretationController],
  providers: [LawService, OrdinanceService, InterpretationService],
  exports: [LawService, OrdinanceService, InterpretationService],
})
export class LawOpenApiModule {}
