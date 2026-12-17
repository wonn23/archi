import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  Logger,
} from '@nestjs/common'
import {HttpAdapterHost} from '@nestjs/core'
import {BaseError} from 'fejl'
import {isEmpty, omit} from 'lodash'

type FejlError = BaseError<object> & {statusCode?: number}

/** assert의 세 번째 인자로 붙인 값(외부 API의 원래 오류 코드 등)을 메시지 뒤에 적는다. 응답에는 싣지 않는다. */
const logMessage = (error: FejlError): string => {
  const attrs = omit({...error}, ['name', 'statusCode'])
  return isEmpty(attrs)
    ? error.message
    : `${error.message} ${JSON.stringify(attrs)}`
}

/** fejl 오류를 statusCode에 맞는 HTTP 응답으로 바꾼다. */
@Catch(BaseError)
export class FejlExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(FejlExceptionFilter.name)

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(error: FejlError, host: ArgumentsHost) {
    const statusCode = error.statusCode ?? 500
    if (statusCode >= 500) this.logger.error(logMessage(error), error.stack)
    const {httpAdapter} = this.adapterHost
    httpAdapter.reply(
      host.switchToHttp().getResponse(),
      {statusCode, message: error.message, error: error.name},
      statusCode,
    )
  }
}
