import {Law} from '@/law/entities/laws.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {LawController} from './law.controller'
import {LawService} from './law.service'

@Module({
  imports: [TypeOrmModule.forFeature([Law])],
  controllers: [LawController],
  providers: [LawService],
  exports: [LawService],
})
export class LawModule {}
