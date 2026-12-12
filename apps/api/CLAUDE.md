## api 규칙

- 기능(도메인) 단위로 `src/<도메인>/` 폴더를 만들고, 그 안에 module·controller·service·DTO를 둔다.
- 외부 API 응답 해석·변환 같은 순수 로직은 NestJS에 의존하지 않는 파일로 분리하고 vitest로 단위 테스트한다. 서비스는 HTTP 호출과 설정 조회만 맡는다.
- 입력은 class-validator DTO로 검증한다. 컨트롤러에서 직접 검사하지 않는다.
- 오류 검사는 fejl의 `assert`로 한 줄에 쓴다. `if (!x) throw`와 컨트롤러의 try/catch 변환을 쓰지 않는다. HTTP 상태는 오류 클래스의 `statusCode`에 두고, 전역 예외 필터가 응답으로 바꾼다.
  ```ts
  NotFound.assert(address, '주소를 찾을 수 없습니다') // fejl 기본 오류
  JusoError.assert(response.ok) // 도메인 오류
  ```
- 도메인 오류는 `MakeErrorClass(기본 메시지, {statusCode})`로 만든다. 사용자가 입력을 고쳐 해결되는 오류(4xx)와 서버 쪽 오류(5xx)를 다른 클래스로 구분한다.
  ```ts
  export class KeywordError extends MakeErrorClass('검색어를 확인해 주세요', {
    statusCode: 400,
  }) {}
  export class AddressError extends MakeErrorClass(
    '주소 검색 서버에 연결하지 못했습니다',
    {statusCode: 502},
  ) {}
  ```
- 외부 API의 원본 예외 메시지를 클라이언트로 넘기지 않는다. 요청 URL에 API 키가 들어 있을 수 있다.
- 컨트롤러 반환 타입은 `@archi/types`의 타입으로 명시해 web과 계약을 맞춘다.

### fejl 전환 상태

`src/address/`는 아직 fejl 이전 방식(`if (!x) throw`, 컨트롤러 try/catch)이고 전역 예외 필터도 `src/main.ts`에 없다. 이 코드를 새 코드의 본보기로 삼지 않는다. 처음 fejl 오류를 쓰는 작업에서 필터를 만들어 `main.ts`에 등록하고, 전환을 마치면 이 절을 지운다.
