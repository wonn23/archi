import {MakeErrorClass} from 'fejl'

/** 검색어를 고치면 해결되는 오류. */
export class KeywordError extends MakeErrorClass('검색어를 확인해 주세요', {
  statusCode: 400,
}) {}

/** 키·네트워크·응답 형식 등 주소 검색 서버 쪽 오류. */
export class JusoError extends MakeErrorClass('주소 검색 서버에 연결하지 못했습니다', {
  statusCode: 502,
}) {}
