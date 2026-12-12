import {Module} from '@nestjs/common'
import {AddressController} from './address.controller'
import {JusoService} from './juso.service'

@Module({
  controllers: [AddressController],
  providers: [JusoService],
})
export class AddressModule {}
