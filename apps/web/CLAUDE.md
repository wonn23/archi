## web 규칙

- 기능 단위 폴더(`src/<기능>/`)에 컴포넌트·Provider·변환 로직을 함께 둔다.
- api는 항상 상대 경로 `/api/...`로 호출한다. 개발 중에는 Vite가 api 서버로 프록시한다.
- 모달처럼 결과를 돌려받는 UI는 Context + Promise 패턴으로 연다. 여는 함수가 선택 결과(취소 시 `null`)를 Promise로 반환한다.
- 인라인 `style`을 새로 쓰지 않는다. 컴포넌트는 antd, 레이아웃·간격은 tailwindcss로 한다.
