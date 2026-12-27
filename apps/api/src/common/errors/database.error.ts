import {MakeErrorClass} from 'fejl'

export class DatabaseConfigError extends MakeErrorClass(
  '데이터베이스 환경 파일을 읽지 못했습니다',
  {
    statusCode: 500,
  },
) {}

/** 옛 스키마를 읽는 법규 검색·검토·기록·규칙 상태를 새 DB에서 부른 경우 */
export class LegalSchemaNotReadyError extends MakeErrorClass(
  '법규 검색과 검토 기록은 새 DB 구조로 옮기는 중이라 아직 쓸 수 없습니다',
  {statusCode: 503},
) {}
