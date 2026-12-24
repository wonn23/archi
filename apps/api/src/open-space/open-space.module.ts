import {Module} from '@nestjs/common'
import {TypeOrmModule} from '@nestjs/typeorm'
import {VworldModule} from '@/vworld/vworld.module'
import {OpenSpaceRule} from './entities/open-space-rule.entity'
import {OpenSpaceController} from './open-space.controller'
import {OpenSpaceService} from './open-space.service'

@Module({
  imports: [VworldModule, TypeOrmModule.forFeature([OpenSpaceRule])],
  controllers: [OpenSpaceController],
  providers: [OpenSpaceService],
})
export class OpenSpaceModule {}
