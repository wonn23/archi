## api 규칙

- 기능(도메인) 단위로 `src/<도메인>/` 폴더를 만들고, 그 안에 module·controller·service·DTO를 둔다.
- 법제처 API 호출과 응답 변환은 `src/law-open-api/`에만 두고 DB를 쓰지 않는다. 새 법규 DB(`law` 등)에 저장하는 코드는 `src/law/`에 두고, 법제처를 직접 부르지 않고 `law-open-api`의 `○○ApiClient`를 주입받는다. 법제처를 부르는 클래스는 DB 서비스와 구분되게 `LawApiClient`(`law-api.client.ts`)처럼 이름 짓는다. 별표 파일과 법제처 원본 응답은 `LawFileStoreService`로만 보관하고, DB에는 보관 폴더(`LAW_FILE_DIR`, 기본 `apps/api/storage`) 안의 경로를 적는다.
- 법규 저장은 `collect:laws`, `collect:ordinances`, `collect:admin-rules`, `collect:links` 순서로 실행한다. 연결은 의존하는 쪽의 글에 붙으므로 `collect:links`가 마지막이다. 종류마다의 수집 서비스는 본문을 `ProvisionDraft`로 바꾸기만 하고, DB 저장은 `LawStoreService`로만 한다. 여러 별표를 묶은 조례 파일은 저장할 때 별표마다 나누며, 나누는 규칙은 `src/law/utils/split-bundled-annex.ts`에만 둔다. 이미 저장한 묶음은 `split:annexes`로 나눈다.
- 엔티티는 새 법규 DB의 10개(`src/law`, `src/rule`, `src/change`)뿐이다.
- 검토 서비스(건폐율·용적률, 높이, 공지, 주차, 용도)는 DB를 직접 조회하지 않고, 규칙은 `RuleQueryService`(`src/rule`), 법령·조례 본문은 `LawQueryService`(`src/law`)로 읽는다. 기준일에 시행 중인 버전을 고르고 근거 조문의 개정을 확인하는 일을 이 두 곳에서만 한다. 판정은 각 폴더의 `utils`에 있는 순수 함수가 하고, 개정·초안 상태는 `@/rule/utils/apply-rule-state`로 결과에 붙인다. 초안 규칙을 계산에 쓸지는 `usableRuleStatuses`(환경 변수 `RULE_DRAFTS_ENABLED`)에서만 정한다. 개별 검수를 켤지는 `reviewEnabled`(`RULE_REVIEW_ENABLED=true`와 32바이트 이상의 `RULE_REVIEW_KEY`)에서만 정하고, 켜면 묶음 확인 API는 거절한다. 운영 화면의 규칙 목록과 확인 처리는 `src/rule/rule-sets/`에 두고, 규칙의 조건과 값을 문장으로 옮기는 일은 그 `utils`에서만 한다.
- 법령 개정 확인은 `src/change/`에 둔다. 순서는 `ChangeJobService` 하나에만 두고 예약과 `check:law-changes`가 함께 쓴다. 수집기의 `update`가 새 버전을 저장하고, `ChangeRecorderService`가 바뀐 조문과 영향받는 규칙 묶음을 `change_check`에 적은 뒤에만 슬랙으로 보낸다. 시행일이 돼 빠진 임베딩은 개정을 알린 뒤 맨 마지막에 `EmbedLawsService.embedMissing`이 채운다. 규칙의 값과 상태는 고치지 않는다. 사람이 고른 처리 결과(영향없음·교체함)는 `ChangeDecisionService`만 적는다. 실행 결과와 보내지 못한 알림은 DB가 아니라 `ChangeStateService`의 파일에 남긴다. 새 법령의 연결을 찾지 않고, 있던 연결만 바뀐 글로 옮긴다. 채우지 못한 법은 슬랙으로 알리고 다음 확인 때 다시 채운다. 손으로 채울 때는 `embed:laws --missing`을 쓴다. 글 없이 파일만 있는 별표는 7일이 지나면 빠진 것으로 세지 않으므로 `embed:laws '법 이름'`으로 채운다.
- 환경 파일은 `@/common/env-files`의 `envFilePath()`로만 고른다. 테이블은 모두 `public`에 엔티티로만 만든다. 엔티티에 `schema`를 적지 않고, DB 함수·트리거·뷰를 만들지 않는다(그 일은 서비스 코드로 한다).
- 외부 API 응답 해석·변환 같은 순수 로직은 NestJS에 의존하지 않는 파일로 분리하고 vitest로 단위 테스트한다. 서비스는 HTTP 호출과 설정 조회만 맡는다.
- 입력은 class-validator DTO로 검증한다. 컨트롤러에서 직접 검사하지 않는다.
- TypeORM 엔티티의 설명은 코드 주석(`//`, `/** */`)이 아니라 `@Column`의 `comment` 옵션에 쓴다. 설명이 DB 컬럼 주석으로 남아 DB에서도 바로 보이게 하기 위함이다.
  ```ts
  @Entity({name: 'law'})
  export class Law {
    @Column({length: 255, comment: '법령명 또는 자치법규명'})
    name: string
  }
  ```
- `string` 속성의 `@Column`에는 `type: 'varchar'`를 쓰지 않는다. TypeORM이 기본으로 varchar로 만든다. `string | null`처럼 null을 허용하는 속성은 타입 정보가 `Object`로 남아 추론되지 않으므로 `type`을 적는다.
- 일시 컬럼은 `timestamptz`로 둔다. `@CreateDateColumn`·`@UpdateDateColumn`은 기본이 시간대 없는 `timestamp`라 `type: 'timestamptz'`를 적는다. DB와 api의 시간대가 달라도 시각이 어긋나지 않게 하기 위함이다.
- JSON 컬럼은 `jsonb`로 둔다.
- 정렬(`order`)에 쓰는 한글 컬럼에는 `collation: 'C'`를 적는다. PostgreSQL의 기본 콜레이션(en_US.utf8)은 한글을 가나다순으로 정렬하지 못한다.
- DTO·엔티티 속성의 type에 쓰는 enum성 값(리터럴 유니온, `enum`, `@IsIn` 목록, `@ApiProperty`의 `enum`·`example`)은 영문 대문자 코드(`CURRENT`)가 아니라 한글(`현행`)로 쓴다. 값에는 띄어쓰기를 넣지 않는다(`원문대조`). DB에서 저장값을 바로 읽을 수 있고 값과 표시 문구를 따로 매핑하지 않아도 되기 위함이다. 이미 저장된 값을 바꿀 때는 마이그레이션(`src/database/migrations/`)으로 기존 행을 UPDATE한다. JSON 컬럼 안의 조건식 식별자(`fact`·`op`)는 평가 엔진이 코드로 읽는 값이라 예외다.
  ```ts
  export type EnforcementStatus = '시행예정' | '시행중' | '시행종료'

  @Column({length: 16, comment: '시행 상태(시행예정, 시행중, 시행종료)'})
  lawStatus: EnforcementStatus
  ```
- 오류 검사는 fejl의 `assert`·`makeAssert`로 한 줄에 쓴다. `if (!x) throw`를 쓰지 않는다. HTTP 상태는 오류 클래스의 `statusCode`에 두고, 전역 예외 필터가 응답으로 바꾼다. 컨트롤러에서는 오류를 잡아 변환하지 않는다.
- Promise의 실패를 처리할 때는 `try/catch` 대신 `.catch()` 체인으로 쓴다. 조건 없이 다른 오류로 바꿔 던질 때는 `assert(false, …)`가 아니라 `throw new <오류 클래스>(…)`로 쓴다.
  ```ts
  const response = await fetch(url).catch((error) => {
    throw new JusoConnectionError(undefined, failureKind(error))
  })
  ```
- 도메인 오류는 `src/common/errors/`에 `MakeErrorClass(기본 메시지, {statusCode})`로 만든다. 사용자가 입력을 고쳐 해결되는 오류(4xx)와 서버 쪽 오류(5xx)를 다른 클래스로 구분한다. 오류 클래스의 메서드 안에서도 `HttpException`이 아니라 그 클래스 자신을 던진다. 그래야 전역 예외 필터를 거치고 응답의 `error`에 클래스 이름이 남는다.
- 외부 API 오류 클래스는 실패 종류(`Config`·`Connection`·`Response`·`Result`)마다 하나씩 만들고 `<출처><종류>Error`로 이름 짓는다. 같은 종류의 검사는 여러 곳에서 같은 클래스를 쓴다. 호출하는 줄만 읽어도 어느 외부 API의 어떤 실패인지 보이게 하기 위함이다. 메시지는 클래스 정의에만 쓰고 `assert`에 넘기지 않는다. 단, `<출처>ResultError`는 외부 API가 보낸 오류 메시지와 코드를 그대로 넘긴다.
  ```ts
  VworldConfigError.assert(key)                    // 키 환경변수가 없음
  VworldConnectionError.assert(response.ok)        // 서버에 닿지 못함
  VworldResponseError.assert(result)               // 응답 형식이 예상과 다름
  VworldResultError.assert(ok, `${resultMsg} (${resultCode})`)  // 외부 API가 오류로 응답함
  // 응답·로그: 인증키 정보가 올바르지 않습니다. (INCORRECT_KEY)
  ```
- fejl 기본 오류(`NotFound` 등)는 이름이 범용이라 메시지를 넘겨 쓴다.
- `assert`와 `makeAssert`는 검사할 값이 어디 있는지로 고른다.
  - 값이 이미 변수에 있으면 `assert`를 쓴다. 값의 속성(`response.ok`)이나 식(`/^\d+$/.test(v)`)을 검사할 때도 `assert`를 쓴다. `makeAssert`는 넘겨받은 값 자체가 참인지만 본다.
  - Promise 결과를 받자마자 검사할 때는 `.then(X.makeAssert())`를 쓴다. 검사 하나 때문에 중간 변수를 만들지 않고, 검사가 값을 가져오는 줄에 붙는다.
  - 같은 검사를 여러 곳에서 하면 `makeAssert`로 만든 함수를 상수로 두고 다시 쓴다.
  ```ts
  const key = this.config.get<string>('VWORLD_KR_KEY')
  VworldConfigError.assert(key)                                   // 값이 변수에 있음
  const response = await fetch(url).catch((error) => {
    throw new VworldConnectionError(undefined, failureKind(error))  // 원인 분류를 남김
  })
  VworldConnectionError.assert(response.ok)                       // 속성을 검사함
  const land = await this.findLand(pnu).then(NotFound.makeAssert('토지특성 정보를 찾을 수 없습니다'))
  ```
- fejl의 `makeAssert`는 타입상 메시지가 필수다. 그래서 도메인 오류에서 `makeAssert`를 쓰려면 그 클래스에 메시지를 선택으로 받는 `makeAssert`를 다시 정의한다. 실제로 `makeAssert`를 쓰는 클래스에만 둔다. 메시지를 넘기지 않으면 클래스의 기본 메시지가 쓰인다.
  ```ts
  export class VworldResponseError extends MakeErrorClass('브이월드 응답 형식이 올바르지 않습니다', {
    statusCode: 502,
  }) {
    static makeAssert<T>(message?: string | (() => string)): Asserter<T> {
      return (value) => {
        this.assert(value, message)
        return value as NonFalsy<T>
      }
    }
  }
  ```
- 외부 API 호출의 원본 예외(`fetch` 실패 등)는 통째로 로그에 남기거나 클라이언트로 넘기지 않는다. `message`·`cause`·요청 URL에 API 키가 들어 있을 수 있다. 원인을 찾는 데 필요한 분류(`name`, `cause.code`처럼 키가 들어갈 수 없는 값)만 골라 `assert`의 세 번째 인자로 오류 객체에 붙인다. 외부 API 응답 본문의 오류 메시지는 요청 URL을 담지 않으므로 그대로 보여 준다.
- juso처럼 새로 붙이는 외부 API는 `@/common/http/fetch-json`의 `fetchJson(url, <출처>ConnectionError)`로 호출한다. 원본 예외를 잡는 곳은 이 헬퍼뿐이라 서비스에는 `try/catch`도 `.catch`도 두지 않는다. vworld·data-go는 아직 서비스 안에서 같은 처리를 한다.
- 응답에는 보일 필요가 없고 원인을 찾는 데만 필요한 값(HTTP 상태 등)은 `assert`의 세 번째 인자로 오류 객체에 붙인다. 전역 예외 필터가 5xx 오류를 기록할 때 메시지 뒤에 함께 적고, 응답에는 싣지 않는다.
  ```ts
  VworldConnectionError.assert(response.ok, undefined, {status: response.status})
  // 로그: 브이월드 서버에 연결하지 못했습니다 {"status":503}
  ```
- 컨트롤러 반환 타입은 `@archi/types`의 타입으로 명시해 web과 계약을 맞춘다.
