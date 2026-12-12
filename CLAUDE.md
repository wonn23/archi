## 프로젝트 개요

ARCHI는 건축사가 클라이언트로부터 건축 의뢰를 받았을 때 대지(토지) 정보·주소·건축물 용도·사업유형·규모를 입력하면, 해당 대지와 건축계획에 관련된 법률·시행령·시행규칙·행정규칙·자치법규·지구단위계획·개별 고시를 공식 출처에서 탐색·수집하고, 검증된 규칙과 계산식으로 적용 여부와 적합 여부를 자동 판정하여 Excel 체크리스트와 종합 설계 가이드로 출력하는 독립 프로그램이다.

- ARCHI는 "법규를 찾아주는 도구"가 아니라 건축계획의 법적 제한과 검토 결과를 근거와 함께 관리하는 실무 자동화 시스템이다.
- 여러 프로젝트에서 반복 사용하는 범용 도구를 목표로 한다.
  전문가 판단을 모두 대체하거나 인허가를 보장하지 않는다.

### 해결하려는 문제

- 국가법령·지방조례·행정규칙·지구단위계획·개별 고시에 흩어진 기준을 수작업으로 검색·계산·문서화하는 데 드는 시간
- 인지하지 못한 법규 누락, 개정 법규와 시행일 혼동
- 면적 산정·예외조건·계산식 오류, 판단 근거와 이력의 미축적

## 기술 스택

(예정) 표시는 아직 설치하지 않은 것이다. 해당 영역을 새로 작성할 때 이 라이브러리로 시작한다.

- 공통: TypeScript, pnpm + Turborepo, fejl(예정)
- api: NestJS, class-validator
- web: React, Vite, antd
  - 스타일: 컴포넌트는 antd, 레이아웃·간격은 tailwindcss(예정)
  - 상태: 서버 데이터는 tanstack query(예정), 클라이언트 UI 상태만 zustand(예정)

사용하지 않는 기술: styled-components, redux, material ui

앱별 규칙은 `apps/api/CLAUDE.md`, `apps/web/CLAUDE.md`에 있다.

## 공통 규칙

- 오류 처리는 fejl로 한다.
- `packages/types`(`@archi/types`)에는 api·web이 주고받는 타입만 둔다. 빌드 없이 소스를 직접 가져가므로 런타임 코드를 넣지 않는다.
- 환경변수는 저장소 루트의 `.env` 하나로 관리한다. 외부 API 키는 api에서만 쓰고 web에 노출하지 않는다.

## 명령어

루트에서 `pnpm dev`·`build`·`test`·`check-types`를 실행하면 turbo가 모든 패키지에 돌린다.

```sh
pnpm --filter @archi/api exec vitest run src/address/juso.spec.ts   # 테스트 파일 하나
pnpm --filter @archi/api exec vitest run -t '테스트 이름'             # 이름으로 하나
```

## 관례

코드 주석, 오류 메시지, 테스트 이름, 커밋 메시지는 한국어로 쓴다. 커밋은 `fix:`/`chore:` 같은 Conventional Commits 접두사를 붙이고, 본문에 이유를 적는다.
