import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LawVersionProvision} from './entities/law-version-provision.entity'
import {LawVersion} from './entities/law-version.entity'
import {Law} from './entities/law.entity'
import {LawQueryService} from './law-query.service'

@Module({
  imports: [TypeOrmModule.forFeature([Law, LawVersion, LawVersionProvision])],
  providers: [LawQueryService],
  exports: [LawQueryService],
})
export class LawQueryModule {}
