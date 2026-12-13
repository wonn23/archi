import {type ArgumentsHost, Catch, type ExceptionFilter, Logger} from '@nestjs/common'
import {HttpAdapterHost} from '@nestjs/core'
import {BaseError} from 'fejl'

type FejlError = BaseError<object> & {statusCode?: number}

/** fejl 오류를 statusCode에 맞는 HTTP 응답으로 바꾼다. */
@Catch(BaseError)
export class FejlExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(FejlExceptionFilter.name)

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(error: FejlError, host: ArgumentsHost) {
    const statusCode = error.statusCode ?? 500
    if (statusCode >= 500) this.logger.error(error.message, error.stack)
    const {httpAdapter} = this.adapterHost
    httpAdapter.reply(
      host.switchToHttp().getResponse(),
      {statusCode, message: error.message, error: error.name},
      statusCode,
    )
  }
}
