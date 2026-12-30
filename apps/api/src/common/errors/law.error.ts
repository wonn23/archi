import {MakeErrorClass} from 'fejl'

export class LawConfigError extends MakeErrorClass(
  '국가법령정보 사이트의 key가 설정되지 않았습니다',
  {
    statusCode: 500,
  },
) {}

export class LawConnectionError extends MakeErrorClass(
  '국가법령정보 서버에 연결하지 못했습니다',
  {
    statusCode: 502,
  },
) {}

export class LawResponseError extends MakeErrorClass(
  '국가법령정보 응답 형식이 올바르지 않습니다',
  {
    statusCode: 502,
  },
) {}

export class LawResultError extends MakeErrorClass(
  '국가법령정보가 오류로 응답했습니다',
  {
    statusCode: 502,
  },
) {}

export class AnnexParseError extends MakeErrorClass(
  '별표 파일에서 글을 읽지 못했습니다',
  {
    statusCode: 500,
  },
) {}

export class LawNotFoundError extends MakeErrorClass(
  '해당 법령을 찾지 못했습니다. 법령ID·법령일련번호와 시행일자가 맞는지 확인하세요',
  {
    statusCode: 404,
  },
) {}
