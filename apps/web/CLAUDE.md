## web 규칙

- 기능 단위 폴더(`src/<기능>/`)에 컴포넌트·Provider·변환 로직을 함께 둔다.
- api는 항상 상대 경로 `/api/...`로 호출한다. 개발 중에는 Vite가, 배포(Vercel)에서는 `vercel.json`의 rewrites가 api 서버로 넘긴다.
- 한 화면에서만 쓰는 모달은 `open`·`onSelect`·`onCancel` props로 제어하는 컴포넌트로 둔다. 여러 화면에서 여는 모달만 Context + Promise 패턴(여는 함수가 선택 결과, 취소 시 `null`을 Promise로 반환)으로 연다.
- 인라인 `style`을 새로 쓰지 않는다. 컴포넌트는 antd, 레이아웃·간격은 tailwindcss로 한다.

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
