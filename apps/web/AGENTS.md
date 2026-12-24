## web 규칙

- 기능 단위 폴더(`src/<기능>/`)에 컴포넌트·Provider·변환 로직을 함께 둔다.
- api는 항상 상대 경로 `/api/...`로 호출한다. 개발 중에는 Vite가, 배포(Vercel)에서는 `vercel.json`의 rewrites가 api 서버로 넘긴다.
- 한 화면에서만 쓰는 모달은 `open`·`onSelect`·`onCancel` props로 제어하는 컴포넌트로 둔다. 여러 화면에서 여는 모달만 Context + Promise 패턴(여는 함수가 선택 결과, 취소 시 `null`을 Promise로 반환)으로 연다.
- 컴포넌트는 antd, 레이아웃·간격은 tailwindcss로 한다.
- deprecated된 API를 쓰지 않는다. antd 속성은 기억에 의존하지 말고 `node_modules/antd/es/<컴포넌트>/*.d.ts`의 `@deprecated`를 확인해 안내된 대체 속성을 쓴다(예: Alert는 `message`가 아니라 `title`). 작업을 마치기 전에 `pnpm --filter @archi/web lint`를 실행해 고친 파일에 `no-deprecated` 경고가 없게 한다.
- `!important`, Tailwind의 `!` 표시(`!m-0`, `m-0!`), 인라인 `style`로 antd 스타일을 덮지 않는다. antd 스타일은 `src/index.css`의 `@layer`에서 utilities보다 앞이라 `className`의 Tailwind 클래스가 그대로 이긴다. 새 전역 CSS도 레이어 안에 넣는다(레이어 밖 CSS는 Tailwind보다 우선한다).
- `@ant-design/cssinjs`는 antd가 요구하는 버전과 같게 둔다. 다르면 `main.tsx`의 `StyleProvider`가 오류 없이 무시되어 antd가 레이어 밖으로 나간다. antd를 올린 뒤에는 `pnpm-lock.yaml`에 cssinjs가 한 버전만 있는지 확인한다.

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

## Ant Design

- UI 디자인 및 구현 전 https://ant.design/llms-full.txt를 읽고 Ant Design 컴포넌트를 이해한다. Ant Design으로 코드를 작성할 때 이 지식을 활용한다.
- 프로젝트에 설피된 antd 버전을 기준으로 구현한다.
- Deprecated API와 속성은 사용하지 않는다.
- 컴포넌트는 antd, 레이아웃과 간격은 Tailwind CSS를 사용한다.
- 색상, 모서리, 그림자 등은 Ant Design 디자인 토큰을 우선 사용한다.

### Ant Design 공식 문서

- 디자인 지침: https://ant.design/design.md
- 개발 지침: https://ant.design/docs/react/for-agents.md
- 문서 목차: https://ant.design/llms.txt
- 전체 API: https://ant.design/llms-full.txt
- 컴포넌트 API: https://ant.design/components/{component}.md
- 컴포넌트 구조: https://ant.design/components/{component}/semantic.md
