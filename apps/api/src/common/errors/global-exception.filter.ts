import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common'
import {HttpAdapterHost} from '@nestjs/core'
import type {ApiErrorResponse} from '@archi/types'
import {BaseError} from 'fejl'
import {isEmpty, isString, omit} from 'lodash'

type StatusError = Error & {statusCode?: number}
type ErrorInfo = Omit<ApiErrorResponse, 'path' | 'timestamp'>

const toErrorInfo = (error: unknown): ErrorInfo => {
  if (error instanceof BaseError) {
    const {statusCode = 500, message, name} = error as StatusError
    return {statusCode, message, error: name}
  }
  if (error instanceof HttpException) {
    const body = error.getResponse()
    const message = isString(body)
      ? body
      : ((body as Partial<ErrorInfo>).message ?? error.message)
    return {statusCode: error.getStatus(), message, error: error.name}
  }
  const {statusCode, message, name} = (error ?? {}) as StatusError
  if (statusCode && statusCode >= 400 && statusCode < 500) {
    return {statusCode, message, error: name}
  }
  return {
    statusCode: 500,
    message: 'Internal server error',
    error: 'InternalServerError',
  }
}

const logMessage = (error: unknown): string => {
  if (!(error instanceof BaseError)) return String(error)
  const attrs = omit({...error}, ['name', 'statusCode'])
  return isEmpty(attrs)
    ? error.message
    : `${error.message} ${JSON.stringify(attrs)}`
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name)

  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(error: unknown, host: ArgumentsHost) {
    const info = toErrorInfo(error)
    if (info.statusCode >= 500) {
      this.logger.error(logMessage(error), (error as Error | undefined)?.stack)
    }
    const {httpAdapter} = this.adapterHost
    const http = host.switchToHttp()
    const body: ApiErrorResponse = {
      ...info,
      path: httpAdapter.getRequestUrl(http.getRequest()),
      timestamp: new Date().toISOString(),
    }
    httpAdapter.reply(http.getResponse(), body, info.statusCode)
  }
}
