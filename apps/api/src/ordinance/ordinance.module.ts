import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {OrdinanceController} from './ordinance.controller'
import {OrdinanceService} from './ordinance.service'

@Module({
  imports: [TypeOrmModule.forFeature([Ordinance])],
  controllers: [OrdinanceController],
  providers: [OrdinanceService],
  exports: [OrdinanceService],
})
export class OrdinanceModule {}
