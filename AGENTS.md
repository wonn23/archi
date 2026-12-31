## 프로젝트 개요

ARCHI는 건축사가 클라이언트로부터 건축 의뢰를 받았을 때 대지(토지) 정보·주소·건축물 용도·규모를 입력하면, 해당 대지와 건축계획에 관련된 법률·시행령·시행규칙·행정규칙·자치법규를 공식 출처에서 탐색·수집하고, 추가된 지구단위계획·개별 고시를 기준으로 검증된 규칙과 계산식으로 적용 여부와 적합 여부를 사용자가 판단하기 편하도록 자료를 정리하여 제공한다. Excel 체크리스트와 종합 설계 가이드로 출력하는 독립 프로그램이다.

- ARCHI는 "법규를 찾아주는 도구"일 뿐만 아니라 건축계획의 법적 제한과 검토 결과를 근거와 함께 관리하는 실무 자동화 시스템이다.
- 여러 프로젝트에서 반복 사용하는 범용 도구를 목표로 한다.
  전문가 판단을 모두 대체하거나 인허가를 보장하지 않는다.

### 해결하려는 문제

- 국가법령·지방조례·행정규칙·지구단위계획·개별 고시에 흩어진 기준을 수작업으로 검색·계산·문서화하는 데 드는 시간
- 인지하지 못한 법규 누락, 개정 법규와 시행일 혼동
- 면적 산정·예외조건·계산식 오류, 판단 근거와 이력의 미축적

## 기술 스택

- 공통: TypeScript, pnpm + Turborepo
- api: NestJS(Fastify), class-validator, fejl, Swagger, lodash, fast-xml-parser(공공데이터포털·법제처 XML 응답), decimal.js(건폐율·용적률 등 법규 수치 10진 계산), dayjs(한국 시간 날짜), @nestjs/schedule(매일 법령 개정 확인), polygon-clipping(필지·용도지역 도형 교차 면적)
  - DB: PostgreSQL 18, TypeORM(`@nestjs/typeorm`, 드라이버 `pg`)
- web: React, React Router, Vite, antd, lodash, write-excel-file(Excel 내려받기), polygon-clipping(규모 시뮬레이션에서 대지 안의 공지를 뺀 범위)
  - 스타일: 컴포넌트는 antd, 레이아웃·간격은 tailwindcss
  - 상태: 서버 데이터는 tanstack query, 클라이언트 UI 상태만 zustand
  - lint: ESLint(typescript-eslint, react-hooks, react-refresh, tanstack query).

사용하지 않는 기술: styled-components, redux, material ui

앱별 규칙은 `apps/api/AGENTS.md`, `apps/web/AGENTS.md`에 있다.

## 공통 규칙

- `packages/types`(`@archi/types`)에는 api·web이 주고받는 타입만 둔다. 빌드 없이 소스를 직접 가져가므로 런타임 코드를 넣지 않는다.
- 앱 안의 다른 폴더 파일은 `@/`(각 앱의 `src/`)로 가져온다. 같은 폴더 파일만 `./`로 가져오고 `../`는 쓰지 않는다. 별칭은 각 앱 `tsconfig.json`의 `paths`에만 정의한다(Vite·vitest는 `resolve.tsconfigPaths`로, `nest build`는 Nest CLI가 읽는다).
- 함수는 화살표 함수로 작성한다. `function` 선언문·표현식은 쓰지 않는다. 클래스 메서드는 메서드 문법 그대로 둔다.
- 객체 인자(`params`·`dto`)의 속성은 한 번만 써도 `params.keyword`처럼 접근하지 않고 맨 위에서 `const {keyword, statuses, pageSize} = params`로 구조 분해해서 쓴다.
- 비교식이나 계산식이 들어가거나 여러 조건을 묶는 조건문은 식을 그대로 쓰지 않고, 각 조건을 뜻이 드러나는 변수(`is`·`has` 등으로 시작)에 담아 쓴다. 앞 조건이 참일 때만 뒤 식을 안전하게 계산할 수 있으면(null 검사 등) 그 순서를 지킨다.
  ```ts
  const isEmptyPage = result.items.length === 0
  const isLastPage = page * LAW_SEARCH_MAX_PAGE_SIZE >= result.totalCount
  if (isEmptyPage || isLastPage) {
  ```

## 명령어

```sh
pnpm --filter @archi/api exec vitest run src/juso/juso.spec.ts   # 테스트 파일 하나
pnpm --filter @archi/api exec vitest run -t '테스트 이름'        # 이름으로 하나
```

## 관례

코드 주석, 오류 메시지, 테스트 이름, 커밋 메시지는 한국어로 쓴다. 커밋은 `fix:`/`chore:` 같은 Conventional Commits 접두사를 붙이고, 본문에 이유를 적는다.

## 브라우저 테스트

- 브라우저 테스트와 웹 UI 검증에는 agent-browser를 최우선으로 사용한다.
- 작업 전 `agent-browser skills get core`를 실행하여
  현재 설치 버전의 사용 지침을 읽는다.
- agent-browser로 검증할 수 없는 경우에만 다른 브라우저
  도구를 사용하고 그 이유를 보고한다.
- 브라우저 테스트는 개발 환경에서만 진행한다.

### 테스트 절차

1. 개발 서버의 실행 여부를 확인한다.
2. agent-browser로 대상 페이지에 접속한다.
3. snapshot -i로 화면의 상호작용 요소를 확인한다.
4. 실제 사용자와 동일하게 클릭, 입력, 검색, 이동을 수행한다.
5. 화면 변경 후 snapshot을 다시 조회한다.
6. 스크린샷을 촬영하고 시각적으로 검증한다.
7. console 및 errors 명령으로 오류를 확인한다.
8. 테스트 종료 후 생성한 브라우저 세션을 닫는다.

### 반응형 검증

- 모바일 소형: 320 × 800
- 모바일 일반: 390 × 844
- 데스크톱: 1280 × 720
- 데스크톱 대형: 1920 × 1080

### 검증 결과 보고

- 사용한 브라우저 도구
- 테스트한 URL
- 테스트 시나리오 및 통과 여부
- 콘솔 오류 및 예외
- 발견한 UI 문제
- 검증하지 못한 항목과 이유

### macOS 브라우저 실행 환경

- macOS에서 agent-browser로 Chrome을 실행할 때는
  Codex 샌드박스 외부 실행 권한을 사용한다.
- 브라우저 실행이 필요한 명령은 처음부터
  require_escalated 권한으로 요청한다.
- 동일한 브라우저 세션을 유지하여 불필요한 재실행을 방지한다.
- Chrome 실행 대기시간은 30초 이상 확보한다.
- \_RegisterApplication 또는 SIGABRT 오류가 발생하면
  동일한 샌드박스 환경에서 반복 실행하지 않는다.
- Chrome 자체의 보안 샌드박스는 비활성화하지 않는다.
- 테스트 종료 후 생성한 세션만 종료한다.

## AGENTS.md 관리

- 각 CLAUDE.md는 200줄 미만으로 유지한다. 한 앱에만 해당하는 규칙은 `apps/<앱>/AGENTS.md`에, 폴더가 아닌 파일 패턴(예: `**/*.spec.ts`)에 해당하는 규칙은 `.Codex/rules/*.md`의 `paths:` 프런트매터로 둔다. 둘 다 해당 파일을 다룰 때만 불러온다.
- `@경로` import는 쓰지 않는다. 가져온 파일은 세션 시작 때 전부 불러오므로 맥락이 줄지 않는다.
- "기술 스택" 절은 개발자가 `package.json`을 열지 않고 스택을 파악하도록 둔 요약이다. 주요 라이브러리를 추가·교체·제거하는 커밋에서 이 절도 함께 고친다. 그 밖에는 코드에서 바로 보이는 사실을 다시 적지 않는다.
- 지켰는지 코드로 확인할 수 있는 지시만 쓴다.
- CLAUDE.md에 적힌 경로·명령·클래스 이름을 바꾸거나 지우는 커밋에서 CLAUDE.md도 함께 고친다.
