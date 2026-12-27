import {Module} from '@nestjs/common'
import {TransitionController} from './transition.controller'

/** 이 컴퓨터에 보관한 전환 훈련 기록을 보여 준다. 개발 서버에만 등록한다. */
@Module({controllers: [TransitionController]})
export class TransitionModule {}
