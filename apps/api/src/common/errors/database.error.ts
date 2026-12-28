import {MakeErrorClass} from 'fejl'

export class DatabaseConfigError extends MakeErrorClass(
  '데이터베이스 환경 파일을 읽지 못했습니다',
  {
    statusCode: 500,
  },
) {}
