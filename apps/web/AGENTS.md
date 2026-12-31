## web 규칙

- 기능 단위 폴더(`src/<기능>/`)에 컴포넌트·Provider·변환 로직을 함께 둔다.
- api는 항상 상대 경로 `/api/...`로 호출한다. 개발 중에는 Vite가, 배포(Vercel)에서는 `vercel.json`의 rewrites가 api 서버로 넘긴다.
- 한 화면에서만 쓰는 모달은 `open`·`onSelect`·`onCancel` props로 제어하는 컴포넌트로 둔다. 여러 화면에서 여는 모달만 Context + Promise 패턴(여는 함수가 선택 결과, 취소 시 `null`을 Promise로 반환)으로 연다.
- deprecated된 API를 쓰지 않는다. antd 속성은 기억에 의존하지 말고 `node_modules/antd/es/<컴포넌트>/*.d.ts`의 `@deprecated`를 확인해 안내된 대체 속성을 쓴다(예: Alert는 `message`가 아니라 `title`). 작업을 마치기 전에 `pnpm --filter @archi/web lint`를 실행해 고친 파일에 `no-deprecated` 경고가 없게 한다.
- `!important`, Tailwind의 `!` 표시(`!m-0`, `m-0!`), 인라인 `style`로 antd 스타일을 덮지 않는다. antd 스타일은 `src/index.css`의 `@layer`에서 utilities보다 앞이라 `className`의 Tailwind 클래스가 그대로 이긴다. 새 전역 CSS도 레이어 안에 넣는다(레이어 밖 CSS는 Tailwind보다 우선한다).
- `@ant-design/cssinjs`는 antd가 요구하는 버전과 같게 둔다. 다르면 `main.tsx`의 `StyleProvider`가 오류 없이 무시되어 antd가 레이어 밖으로 나간다. antd를 올린 뒤에는 `pnpm-lock.yaml`에 cssinjs가 한 버전만 있는지 확인한다.

## React Effect 사용 기준

- props·폼·조회 결과로 계산할 수 있는 값은 렌더링 중 계산한다. 같은 값을 별도 상태나 폼에 복사하기 위한 `useEffect`를 추가하지 않는다. 기본값을 표시할 때 미입력과 사용자가 직접 지운 값을 구분한다.
- 클릭·제출·초기화는 이벤트 핸들러에서 시작하고 서버 조회·변경은 TanStack Query로 처리한다. 대기 중 입력이나 주소가 바뀌면 이전 요청이 새 화면을 갱신하거나 파일을 출력하지 않도록 한다.
- `useEffect`는 브라우저 구독·타이머·외부 요청 상태와의 동기화에 사용한다. 의존성을 명시하고 구독·타이머·직접 생성한 요청은 해제한다. 요소 크기 관찰은 `src/lib/useElementResize.ts`를 우선 사용한다.
- `useLayoutEffect`는 화면이 그려지기 전 필요한 DOM 측정·스크롤 복원·포커스 이동에 한정한다. 의존성 경고를 끄거나 Effect 종류만 바꿔 우회하지 않는다.

## TanStack Query 커스텀 훅 명명 규칙

1. 데이터 조회
   `use + [도메인/대상] +Query` 형태로 사용할 것 단수형과 복수형을 구분한다.

   예시
   단일 데이터 조회: `useUserQuery`,`usePostDetailQuery`
   목록 데이터 조회: `useUsersQuery`,`usePostsQuery`
   무한 스크롤 조회: `useInfinitePostsQuery`
   조건부/필터 조회: `useUserByIdQuery`

2. 데이터 변경
   `use + [동사] +[대상] Mutation` 형태를 사용한다. 어떤 변경 작업인지 명확히 드러낸다.

   예시
   생성: `useCreatePostMutation`, `useAddCommentMutation`
   수정: `useUpdateProfileMutation`, `useEditPostMutation`
   삭제: `useDeletePostMutation`, `useRemoveTodoMutation`
   특수 액션: `useLoginMutation`, `useLikePostMutation`

## Ant Design과 getdesign

### 디자인 기준

- UI 작업 전 [DESIGN.md](./DESIGN.md)와 [src/lib/theme.ts](./src/lib/theme.ts)를 확인한다. 화면 구성, 시각 규칙, 상호작용, 반응형 배치와 접근성은 ARCHI의 확정된 디자인 명세인 `DESIGN.md`를 따른다.
- 기존 화면을 유지보수할 때 공통 스타일의 실제 적용값은 `src/lib/theme.ts`를 우선한다. 테마 변경 작업에서는 `DESIGN.md` 맨 위 토큰과 `theme.ts`의 값을 함께 고친다.
- 적용 대상 여부, 한도 산출, 적합 판정을 구분한다. 상태는 아이콘과 한국어 상태명을 함께 표시하고 성공·경고·오류·안내에는 antd의 의미별 토큰을 사용한다. 법령 별표의 고정폭 글꼴과 줄 맞춤을 보존한다.

### MCP 활용

- 신규 화면과 기존 화면 모두 `DESIGN.md`를 기준으로 설계한다. 새 디자인 탐색이나 비교가 필요할 때만 getdesign MCP의 `search_designs`로 후보를 찾고 `get_design`으로 상세 규칙을 확인한다. 사용자가 지정한 디자인이 있으면 바로 조회한다.
- 외부 디자인을 조회해도 기존 `DESIGN.md`와 전역 테마를 자동으로 교체하지 않는다. 디자인 변경 요청이 있으면 적용할 규칙을 antd 토큰에 대응시킨다.
- antd MCP에서 필요한 항목만 조회한다. 컴포넌트 속성은 `antd_info`, 문서·예제는 `antd_doc`·`antd_demo`, 내부 구조는 `antd_semantic`, 버전별 변경은 `antd_changelog`로 확인한다.
- 테마 작업에는 `antd_token`과 `antd_design_md`를 참고한다. MCP를 사용할 수 없으면 로컬 디자인 파일과 설치된 타입 정의, 아래 공식 문서를 사용한다. API 지원 여부는 프로젝트에 설치된 antd 버전을 기준으로 판단한다.

### 구현과 검증

- UI 컴포넌트와 상호작용은 antd로 구현한다. Tailwind CSS는 배치·크기·간격·반응형 레이아웃에만 사용한다.
- 공통 디자인 값은 `src/lib/theme.ts`의 `token`, 컴포넌트별 값은 `components`에 정의한다. 화면별로 색상·모서리·그림자·글꼴 값을 하드코딩하지 않는다.
- 추가 스타일은 antd의 Semantic DOM `classNames`와 CSS Modules를 활용하고 `@layer archi` 안에서 `var(--ant-...)`를 사용한다. React에서 토큰 값이 필요하면 `theme.useToken()`을 사용한다. 내부 `.ant-*` 선택자에 의존하지 않는다.
- UI 변경 후 `DESIGN.md`의 ‘화면 검수’ 항목에 따라 모바일(320px·390px)과 데스크톱(1280px)에서 변경 화면을 확인한다. 넓은 표는 표 안에서만 가로 스크롤되게 하고, 키보드 포커스·입력 라벨 연결·일반 텍스트 명암비(4.5:1 이상)를 확인한다.
- 웹 린트와 함께 `pnpm --filter @archi/web check-types`, `pnpm --filter @archi/web test`를 실행한다. 검증하지 못한 항목은 결과에 명시한다.

### CSS 관리 기준

- `src/index.css`는 레이어 순서와 폰트·초기화·Tailwind·공통 CSS import만 관리한다. 여러 기능이 공유하는 스타일은 `src/styles/`에서 역할별로 관리한다.
- 기능 전용 스타일은 사용하는 컴포넌트나 기능 폴더에 `이름.module.css`로 둔다. 클래스는 camelCase로 짓고 `import styles from './이름.module.css'`로 가져와 `styles.className`으로 참조한다.
- 공통 CSS와 모듈 모두 `@layer archi` 안에 작성한다. 모듈의 `:global()`은 로컬 선택자 안에서 기존 공통 클래스를 참조할 때만 사용한다.
- 생성된 클래스명이나 해시를 DOM 탐색·테스트에 사용하지 않는다. 역할·라벨·표시 문구 또는 안정적인 ID를 사용한다.

### Ant Design 공식 문서

- 디자인 지침: https://ant.design/design.md
- 개발 지침: https://ant.design/docs/react/for-agents.md
- 문서 목차: https://ant.design/llms.txt
- 전체 API: https://ant.design/llms-full.txt
- 컴포넌트 API: https://ant.design/components/{component}.md
- 컴포넌트 구조: https://ant.design/components/{component}/semantic.md
