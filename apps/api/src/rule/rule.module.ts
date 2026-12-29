import {ChangeCheck} from '@/change/entities/change-check.entity'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {RuleSetBasis} from './entities/rule-set-basis.entity'
import {Rule} from './entities/rule.entity'
import {RuleQueryService} from './rule-query.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([
      Rule,
      RuleSetBasis,
      LawVersion,
      LawVersionProvision,
      ChangeCheck,
    ]),
  ],
  providers: [RuleQueryService],
  exports: [RuleQueryService],
})
export class RuleModule {}
