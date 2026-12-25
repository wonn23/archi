---
name: ARCHI
description: 대지와 건축계획을 법규 근거와 나란히 대조하는 검토 화면
colors:
  primary: "#0b6b86"
  primary-hover: "#08556b"
  primary-active: "#074555"
  soft-blue: "#c9e0fc"
  soft-blue-hover: "#b8dce6"
  ink: "#0c191a"
  body: "#344b50"
  muted: "#566b70"
  control-border: "#71878d"
  hairline: "#d8e4e6"
  surface: "#e8f0f2"
  chip-neutral: "#edf2f3"
  layout: "#f4f8f9"
  card: "#ffffff"
  info-bg: "#e6f4ff"
  info-icon: "#0958d9"
  warning-bg: "#fffbe6"
  warning-icon: "#d48806"
  success-bg: "#f6ffed"
  success-icon: "#389e0d"
  error-bg: "#fff2f0"
  error-icon: "#d9363e"
typography:
  display:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "clamp(40px, 4.6vw, 56px)"
    fontWeight: 600
    lineHeight: 1.18
    letterSpacing: "-0.052em"
  metric:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "28px"
    fontWeight: 600
    lineHeight: "36px"
  headline:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "24px"
    fontWeight: 600
    lineHeight: "32px"
  title:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "18px"
    fontWeight: 600
    lineHeight: "26px"
  alert-title:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "15px"
    fontWeight: 600
    lineHeight: "22px"
    letterSpacing: "-0.012em"
  body:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: "22px"
  chip:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "13px"
    fontWeight: 500
    lineHeight: "20px"
  caption:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "12px"
    fontWeight: 400
    lineHeight: "18px"
  law-body:
    fontFamily: "Pretendard Variable, Pretendard, -apple-system, BlinkMacSystemFont, Apple SD Gothic Neo, Malgun Gothic, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.75
  law-table:
    fontFamily: "D2Coding, ui-monospace, monospace"
    fontSize: "14px"
    fontWeight: 400
    lineHeight: 1.2
rounded:
  sm: "6px"
  md: "8px"
  lg: "12px"
spacing:
  xs: "8px"
  sm: "12px"
  base: "16px"
  md: "20px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.card}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 15px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-primary-active:
    backgroundColor: "{colors.primary-active}"
  button-default:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "40px"
    padding: "0 15px"
  input:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    height: "48px"
  segmented-track:
    backgroundColor: "{colors.surface}"
  segmented-selected:
    backgroundColor: "{colors.soft-blue}"
    textColor: "{colors.primary-hover}"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
  status-chip:
    backgroundColor: "{colors.chip-neutral}"
    textColor: "{colors.ink}"
    typography: "{typography.chip}"
    rounded: "{rounded.sm}"
    padding: "2px 8px"
  status-chip-info:
    backgroundColor: "{colors.info-bg}"
  status-chip-warning:
    backgroundColor: "{colors.warning-bg}"
  status-chip-success:
    backgroundColor: "{colors.success-bg}"
  status-chip-error:
    backgroundColor: "{colors.error-bg}"
  alert-info:
    backgroundColor: "{colors.layout}"
    textColor: "{colors.body}"
    rounded: "{rounded.lg}"
    padding: "16px"
  nav-link-current:
    textColor: "{colors.primary}"
    height: "44px"
  admin-link-current:
    backgroundColor: "{colors.soft-blue}"
    textColor: "{colors.primary-hover}"
    rounded: "{rounded.md}"
    padding: "8px 12px"
---

# ARCHI 웹 디자인 가이드

ARCHI는 건축사가 대지 주소와 건축계획을 입력하고, 해당 대지에 적용되는 건축 법규와 설계 한도를 근거 조문과 함께 검토하는 웹 서비스다. 핵심 업무 흐름은 **주소 조회 → 대지 조건 확인 → 건축계획 입력·수정 → 검토 결과와 근거 확인**이다.

시작 화면에서는 주소 검색에 집중한다. 검토 화면에서는 계획을 바꾸면서 제한 수치와 추가 확인 사항을 비교할 수 있게 한다. 적용 대상 여부, 한도 계산, 적합 판정은 서로 구분해 표시한다.

## Overview

**Creative North Star: "검토 책상"**

건축사가 한쪽에 건축계획을, 다른 쪽에 법규 검토 결과를 펴 놓고 대조하는 책상이다. 계획 수치를 고치면 옆의 한도와 상태가 함께 바뀌고, 근거 조문은 오른쪽에서 꺼내 읽은 뒤 제자리로 돌려놓는다.

책상은 조용하고 자료가 앞에 선다. 화면 바탕은 푸른 기가 도는 옅은 회색, 자료는 흰 카드, 경계는 얇은 선이다. 짙은 청록은 누를 수 있는 것과 핵심 수치에, 옅은 하늘색은 지금 선택한 면에 쓴다. 상태 색은 검토 결과를 전할 때만 나온다.

ARCHI는 AI 챗봇처럼 보이지 않아야 한다. 자동 판단을 내세우는 대신 사용한 입력값, 산식, 조문을 보여 주고 결론 내리지 못한 항목은 사람에게 넘긴다.

**Key Characteristics:**

- 결과 66%, 건축계획 34%의 두 열로 대조한다.
- 흰 카드와 1px 선으로 면을 나누고 그림자는 거의 쓰지 않는다.
- 강조색은 청록 한 계열이며 선택한 면만 옅은 하늘색이다.
- 상태는 아이콘, 한국어 상태명, 옅은 배경을 함께 쓴다.
- 모든 결과에서 산식과 근거 조문으로 이어진다.

### 문서 적용 범위

- 이 문서는 ARCHI 웹 화면의 정보 구조, 시각 규칙, 상호작용과 검수 기준을 정의한다. 화면 이름은 사용자에게 표시하는 기능명이며, 구현 여부와 라우팅은 해당 기능의 코드를 확인한다.
- 문서 맨 위의 토큰은 [theme.ts](./src/lib/theme.ts)와 [index.css](./src/index.css)의 값을 옮긴 것이다. 둘이 다르면 실제 적용값인 코드를 우선하고, 테마를 바꿀 때 이 문서도 함께 고친다.
- 계산식, 적용 조건, 판정 결과는 기존 비즈니스 로직을 따른다. 예시 주소·수치·조문을 기본값으로 넣거나 화면에서 별도 판정 규칙을 만들지 않는다.

## Colors

푸른 기가 도는 회색 바탕에 짙은 청록 하나로 행동을 이끄는 차분한 구성이다.

### Primary

- **짙은 청록** (`#0B6B86`, `colorPrimary`·`colorLink`): 주요 버튼, 링크, 핵심 수치, 현재 메뉴.
- **깊은 청록** (`#08556B`, `colorPrimaryHover`·`colorLinkHover`): 마우스를 올린 상태, 옅은 하늘색 위의 글자, 키보드 포커스 선.
- **가장 깊은 청록** (`#074555`, `colorPrimaryActive`·`colorLinkActive`): 누른 상태.

### Secondary

- **HP Soft Blue** (`#C9E0FC`, `colorPrimaryBg`·`colorPrimaryBorder`·`controlOutline`): 선택한 면과 강조 테두리.
- **물빛 하늘** (`#B8DCE6`, `colorPrimaryBgHover`): 선택 배경 위에 마우스를 올린 상태, 시작 화면 선화의 음영.

### Neutral

- **먹빛** (`#0C191A`, `colorText`): 제목과 본문.
- **설명 글자** (`#344B50`, `colorTextSecondary`): 설명과 결과 요약.
- **보조 글자** (`#566B70`, `colorTextTertiary`·`colorTextPlaceholder`): 보조 문구와 입력 예시.
- **입력 경계선** (`#71878D`, `colorBorder`): 입력란과 기본 버튼의 테두리.
- **구분선** (`#D8E4E6`, `colorBorderSecondary`): 카드 테두리와 행 사이 선.
- **전환 바탕** (`#E8F0F2`, `Segmented.trackBg`): Segmented의 바탕.
- **중립 칩** (`#EDF2F3`): 조회·입력·산출 상태의 칩 배경. antd 토큰 없이 `index.css`의 `.review-chip`에만 있다.
- **화면 바탕** (`#F4F8F9`, `colorBgLayout`): 페이지와 묶음 제목, 펼친 상세의 배경.
- **흰 카드** (`#FFFFFF`, `colorBgContainer`): 카드와 입력란.

### Status

적용 대상·추가 확인·적합·오류 색은 antd의 의미별 기본 토큰을 그대로 쓴다. 배경에는 `color…Bg`, 아이콘에는 `color…TextActive`를 쓴다. 어떤 문구에 어떤 색을 쓰는지는 ‘상태와 오류 처리’에서 정한다.

### Named Rules

**The 선택 면 Rule.** 옅은 하늘색(`#C9E0FC`) 위의 글자는 깊은 청록(`#08556B`, 6.17:1)이나 먹빛을 쓴다. 짙은 청록(`#0B6B86`)은 4.49:1로 기준 4.5:1에 못 미친다.

**The 판정 색 Rule.** 녹색은 계획과 기준을 대조해 ‘적합’ 또는 ‘일반 상한 기준 충족’이 나온 때에만 쓴다. 조회나 계산이 끝났다는 이유로 녹색을 쓰지 않는다. 작업 완료를 알리는 성공 Alert만 예외다.

## Typography

**Display / Body Font:** Pretendard Variable. 불러오지 못하면 시스템 산세리프를 사용한다.
**Label-Mono Font:** D2Coding. 불러오지 못하면 시스템 고정폭 서체를 사용한다. 법령 별표와 시작 화면 선화에 쓴다.

한 서체의 굵기 400과 600, 그리고 크기로 위계를 만든다. 상태 칩만 굵기 500이다.

### Hierarchy

- **Display** (600, 40–56px, 1.18배, 자간 -0.052em): 시작 화면 제목. 너비 840px 이하 32–44px, 480px 이하 32–39px.
- **Metric** (600, 28px / 36px): 핵심 수치. 세 칸 중 가장 긴 값에 맞춰 세 수치를 함께 줄이되 16px 밑으로 내리지 않는다.
- **Headline** (600, 24px / 32px): 업무 화면 제목과 주소.
- **Title** (600, 18px / 26px): 카드 제목.
- **Alert Title** (600, 15px / 22px, 자간 -0.012em): Alert 제목.
- **Body** (400, 14px / 22px): 본문과 결과 항목. 항목명은 600으로 쓴다.
- **Label** (칩 500, 13px / 20px · 보조 문구 400, 12px / 18px): 상태 칩과 보조 문구.
- **Law Body** (400, 16px / 28px): 법령 본문.
- **Law Table** (400, 14px, 1.2배, D2Coding): 법령 별표. 원문 공백과 줄바꿈을 유지하고 상자 문자를 두 칸 너비로 맞춘다.

### Named Rules

**The 한국어 줄바꿈 Rule.** 주소, 상태명, 표의 글은 단어 중간에서 끊지 않는다(`word-break: keep-all`). 칸보다 긴 값만 `overflow-wrap: anywhere`로 넘긴다. 시행일, 공포번호, 조문 번호는 한 줄에 둔다.

**The 숫자 정렬 Rule.** 비교하는 수치는 고정폭 숫자(`tabular-nums`)로 쓴다.

## Layout

일반 본문 폭은 `min(1190px, 94%)`, 운영 화면은 최대 1440px, 독립 검색·출력 카드는 최대 860px이다. 가운데 정렬하고 헤더와 본문의 기준선을 맞춘다. 데스크톱 헤더 높이는 72px, 본문 상하 여백은 32px과 48px이다.

| 화면 조건 | 적용 규칙 |
| --- | --- |
| 기본 | 두 열 사이 20px, 왼쪽 카드 사이 16px, 카드 안쪽 24px, 입력 사이 16px |
| 너비 1020px 이하 | 카드 안쪽 16px, 입력 사이 12px |
| 너비 840px 이하 | 헤더 64px, 메뉴 버튼 44px, 한 열 배치, 카드 안쪽 12px, 입력 카드 고정 해제 |
| 너비 480px 이하 | 추가 확인 항목을 한 줄에 하나씩 배치하고 각 행 높이를 44px 이상 확보 |
| 너비 460px 이하 | 본문 폭 92%, 보조 아이콘을 줄이고 동작 이름과 단위 유지 |
| 높이 660px 이하 | 너비와 관계없이 입력 카드 고정 해제 |

모바일은 요약 → 추가 확인 → ‘건축계획 입력으로 이동’ → 검토 결과 또는 원자료 → 건축계획 순으로 읽는다. 주소는 지번이 분리되지 않도록 줄을 바꾼다. 긴 표와 별표는 해당 영역 안에서만 가로로 스크롤한다.

간격은 8 · 12 · 16 · 20 · 24 · 32px을 쓴다. 입력 카드는 창보다 길어지면 높이 조건과 관계없이 고정을 푼다.

## Elevation & Depth

평평하다. 깊이는 화면 바탕, 흰 카드, 1px 구분선의 밝기 차이로 만든다. 그림자는 시작 화면의 검색창과 본문 위에 뜨는 요소에만 둔다.

### Shadow Vocabulary

- **검색창** (`box-shadow: 0 1px 2px 0 rgba(0,0,0,0.05), 0 1px 6px -1px rgba(0,0,0,0.03), 0 2px 4px 0 rgba(0,0,0,0.03)`, `boxShadowTertiary`): 시작 화면의 주소 검색창.
- **떠 있는 면** (antd 기본 그림자): Drawer, Modal, 선택 목록. 따로 지정하지 않고 antd 값을 쓴다.

### Named Rules

**The 얇은 선 Rule.** 화면에 놓인 카드는 1px 구분선으로만 나눈다. 카드와 주 버튼에 그림자를 넣지 않는다.

## Shapes

- 모서리는 상태 칩과 묶음 제목 6px, 입력과 버튼 8px, 카드와 Alert 12px이다. 큰 버튼과 작은 버튼도 8px을 유지한다.
- 테두리는 1px이다. 입력은 `#71878D`, 카드와 행은 `#D8E4E6`을 쓴다.
- 현재 메뉴는 글자 아래 3px 선으로 표시한다.
- 격자, 원형 기준점, 축측 선화는 시작 화면에만 쓴다.

## Components

React와 Ant Design 컴포넌트를 쓴다. 조용한 도구처럼 보이게 하고 상태가 바뀔 때만 색으로 알린다.

### Buttons

- **Shape:** 모서리 8px, 굵기 600, 기본 높이 40px, 큰 버튼 48px, 작은 버튼 32px.
- **Primary:** 짙은 청록 바탕에 흰 글자, 그림자 없음. 주 행동에 쓴다.
- **Default / Text / Link:** 흰 바탕과 입력 경계선, 바탕 없음, 밑줄 있는 청록 글자 순으로 강조를 낮춘다. 본문 링크에는 밑줄을 유지한다.
- **Hover / Active:** `#08556B`, `#074555`로 짙어진다.
- **Focus:** `#08556B` 2px 선을 2px 띄워 표시한다.
- **Disabled:** antd 기본값을 쓰고 이유를 가까운 곳에 적는다.

### Status Chips

- **Style:** 13px / 20px, 굵기 500, 먹빛 글자, 모서리 6px, 안쪽 여백 2px 8px, 아이콘과 글자 사이 6px.
- **State:** 배경과 아이콘 색만 상태에 따라 바꾼다. 검토 상태는 [ReviewStatusChip](./src/review/components/ReviewStatusChip.tsx), 개정 표시는 [ChangeChip](./src/legal-changes/components/ChangeChip.tsx)을 쓴다.

### Cards

- **Style:** 흰 바탕, 1px 구분선, 모서리 12px(`.surface`), 그림자 없음.
- **Internal Padding:** 24px. 너비 1020px 이하 16px, 840px 이하 12px.

### Inputs

- **Style:** 흰 바탕, 1px 입력 경계선, 모서리 8px. 건축계획 입력은 높이 48px이며 모바일에서도 최소 44px이다.
- **Label / Unit:** 라벨은 입력란 위에, 단위는 값 오른쪽에 둔다. 입력칸이 130px 이하로 좁아지면 증감 버튼을 숨기고 키보드 증감은 유지한다.
- **Form:** 항목 아래 기본 여백은 0으로 두고 그리드 간격으로 조절한다.
- **Focus:** 버튼과 같은 2px 선을 쓴다.

### Segmented

바탕 `#E8F0F2`, 선택 배경 `#C9E0FC`, 선택 글자 `#08556B`. 검토 결과와 원자료, 검색 범위처럼 두 보기를 바꿀 때 쓴다.

대지 검토의 ‘검토 결과 / 원자료’ 전환에서는 선택한 항목을 하늘색 바탕에 먹빛 글자(600)로 강조한다. 선택하지 않은 항목은 보조 글자색(400)을 쓰고, 마우스를 올리면 설명 글자색으로 진하게 표시한다.

### Navigation

- **일반 화면:** 굵기 600의 먹빛 글자다. 현재 메뉴는 청록 글자와 아래 3px 선으로 표시한다.
- **운영 화면:** 높이 44px 이상의 세로 메뉴다. 현재 메뉴는 옅은 하늘색 면과 깊은 청록 글자로 표시한다.
- **Mobile:** 너비 840px 이하에서 44px 메뉴 버튼으로 `min(320px, 90vw)` Drawer를 연다. 일반 메뉴는 오른쪽, 운영 메뉴는 왼쪽에서 열린다.

### Review Row (Signature Component)

- 항목명, 수치 또는 결론, 상태 칩, 펼침 아이콘을 한 행에 두고 행 전체로 여닫는다.
- 행은 1px 선으로 나누고, 마우스를 올리면 화면 바탕색으로 바꾼다. 펼친 상세도 화면 바탕색 위에 놓는다.
- 목록 폭이 440px 이하면 결론을 항목명 아래로 내리고 칩은 오른쪽에 유지한다.

### Metric Grid (Signature Component)

- 같은 폭의 세 칸에 이름, 청록색 수치, 보조 설명 순으로 표시한다. 값이 없으면 ‘—’와 이유를 적는다.
- 일반 요약은 좁은 화면에서도 세 칸을 유지한다. 대지 검토 요약은 지표별 상태와 차이를 읽을 수 있도록 결과 영역 폭이 560px 이하면 세로로 쌓는다. 숫자와 단위를 함께 표시한다.

### Alert · 중요도별 안내

일반 화면과 운영 화면에서 [ArchiAlert](./src/components/ArchiAlert.tsx)를 공통으로 사용한다. 사용자가 먼저 확인하거나 조치할 내용과 참고할 설명을 분리한다. 한 묶음에서는 경고를 위에, 일반 안내를 아래에 12px 간격으로 놓는다. 같은 사유를 여러 번 표시하지 않고 내용이 없는 블록은 생략한다.

| 구분 | 용도와 제목 예시 | 선 아이콘 | 배경과 테두리 |
| --- | --- | --- | --- |
| 경고 `warning` | 원문 대조, 추가 확인, 자료 일부 누락 · **개정 조례 원문 확인 필요** | `ExclamationCircleOutlined` | `colorWarningBg`, `colorWarningBorder` |
| 안내 `info` | 검색 기준, 제외 범위, 참고 설명 · **조문 검색과 검토 범위** | `FileTextOutlined` | `colorBgLayout`, `colorBorderSecondary` |
| 오류 `error` | 실패한 작업과 복구 방법 · **주소 검색 실패** | `CloseCircleOutlined` | `colorErrorBg`, `colorErrorBorder` |
| 성공 `success` | 완료된 작업 알림 | `CheckCircleOutlined` | `colorSuccessBg`, `colorSuccessBorder` |

- **제목**은 조치나 주제를 짧게 쓰고, 18px 선 아이콘과 8px 간격으로 배치한다. 글자는 15px / 22px, 굵기 600이다. 안내 제목은 `colorText`, 아이콘은 `colorTextTertiary`를 쓴다. 나머지 유형은 해당 상태의 `color…TextActive` 57%와 `colorText` 43%를 sRGB로 섞어 아이콘과 제목에 적용한다.
- **본문**은 제목 아래 8px을 띄우고 아이콘 왼쪽 기준선부터 전체 폭을 쓴다. 14px / 22px, `colorTextSecondary`로 표시한다. 긴 사유는 문단마다 8px을 띄우고 조문 번호와 시행일을 가급적 한 줄에 유지한다.
- **크기와 동작**은 테두리 1px, 모서리 12px, 안쪽 여백 16px을 기준으로 한다. 알림이 놓인 영역의 너비가 325px 이하면 여백을 12px로 줄인다. 480px 이하면 다시 조회 등 보조 동작을 본문 아래에 둔다. 추가 확인 바로가기와 상세 펼침 동작은 유지한다.
- **접근성**은 제목만으로도 의미를 알 수 있게 하고 장식 아이콘은 보조 기술에서 숨긴다. 상시 안내와 경고는 `note`, 작업 실패는 `alert`, 완료 알림은 `status`로 전달한다. 법적 판정의 상태 칩은 ‘상태와 오류 처리’ 기준을 유지한다.

**층수·높이 관련 조문**에서는 서버가 공포·시행 순서가 엇갈린 개정본을 알릴 때만 `ordinanceReviewNote`를 경고로 표시한다. 같은 문장을 `notes`에서 한 번 더 보여 주지 않는다. 나머지 안내는 일반 블록에 표시하고 조회 실패 내역은 별도로 유지한다. 시행 예정이라는 이유만으로 원문 누락 경고를 표시하지 않는다.

## Do's and Don'ts

### Do:

- **Do** 상태를 아이콘, 한국어 상태명, 옅은 배경으로 함께 표시한다.
- **Do** 수치 옆이나 바로 아래에 산식과 근거 조문으로 가는 길을 둔다.
- **Do** 선택한 면은 `#C9E0FC`, 그 위의 글자는 `#08556B`로 쓴다.
- **Do** 공통값은 `theme.ts`의 토큰에 두고 화면에서는 `var(--ant-...)`로 참조한다.
- **Do** 긴 표와 별표는 해당 영역 안에서만 가로로 스크롤한다.

### Don't:

- **Don't** AI 챗봇처럼 보이게 하기: 반짝이 아이콘, 보라색 계열, 자동 판단을 내세우는 문구.
- **Don't** 조회하지 못한 항목을 ‘해당 없음’으로, 계산만 끝난 항목을 ‘적합’으로 표시하기.
- **Don't** 카드와 주 버튼에 그림자 넣기.
- **Don't** 시작 화면의 격자와 건축 선화를 검토 화면에 쓰기.
- **Don't** 화면마다 색상과 서체를 복제하거나 내부 `.ant-*` 선택자, 인라인 스타일, `!important`로 덮어쓰기.

## 화면 구성과 이동

일반 화면의 헤더는 왼쪽에 ARCHI 로고, 가운데에 **대지 검토 · 법규 검색**을 배치한다. 오른쪽에는 앞으로 쓸 **내 프로젝트** 버튼을 ‘준비 중’으로 비활성화해 둔다. 로고를 선택하면 시작 화면으로 돌아간다. 현재 메뉴는 청록색 글자와 하단 선으로 표시한다. 좁은 화면에서는 같은 순서로 주 메뉴를 연다.

| 업무 영역 | 화면 | 진입과 역할 |
| --- | --- | --- |
| 대지 검토 | 주소 검색 | 도로명·지번 또는 최근 조회 주소로 검토를 시작한다. |
| 대지 검토 | 검토 결과 · 원자료 | 같은 대지와 건축계획을 유지하며 두 보기를 전환한다. |
| 법규 검색 | 독립 검색 · 관련 법규 검색 | 헤더에서는 독립 화면, 검토 중에는 관련 검색어가 채워진 오른쪽 패널로 연다. |
| 자료 출력 | 대지 자료 Excel | 검토 중인 주소와 내려받을 원자료의 범위를 확인한다. |
| 개발자·운영자 전용 | 운영 홈 · 건폐율·용적률 조례 · 일조·높이 조례 · 주차장 조례 · 법령 개정 | 전용 영역인 `/admin`에서만 제공한다. 일반 사용자 메뉴에는 노출하지 않는다. |
| 프로젝트 관리 예정 기능 | 내 프로젝트 · 설계안 관리 · 설계안 비교 · 검토 이력 · 보고서 | 프로젝트에서 설계안을 선택한 뒤 비교·이력·보고서로 이동한다. |

프로젝트는 한 건축 의뢰의 대지와 여러 설계안을 묶는 단위다. 설계안은 서로 다른 건축계획 입력값과 그에 따른 검토 결과를 담는다. 보고서는 선택한 설계안의 검토 결과와 근거를 정리하는 문서다. 이 세 기능은 향후 설계 범위에 속하며, 현재의 대지 검토와 원자료 내려받기는 프로젝트 생성 없이 이용할 수 있어야 한다.

## 브랜드와 시작 화면

- 검은 바탕에 A·지붕·체크를 결합한 흰 심벌과 ARCHI 글자를 함께 쓴다. 헤더 기준 심벌은 34 × 34px, 글자는 23px, 사이는 10px이다. 심벌 모서리는 9px이다. 글자와 함께 쓰는 심벌은 스크린 리더가 중복해서 읽지 않게 한다.
- 왼쪽 50%에 서비스 설명, 제목, 주소 검색, 최근 조회를 두고 5%를 띄운 뒤 오른쪽 45%에 건축 선화를 배치한다. 제목은 ‘이 땅에 얼마나 / 지을 수 있을까요?’의 두 줄 구성을 기본으로 한다.
- 검색창 안에 돋보기와 ‘대지 조회’ 버튼을 둔다. 도로명과 지번을 모두 안내하고 키보드로 후보를 선택할 수 있게 한다. 화면이 좁으면 검색 영역 아래에 선화를 둔다.
- 격자와 건축 선화는 시작 화면에만 쓴다. 특정 필지의 형상이나 건축 가능 규모를 의미하지 않는다. 검토 화면에서는 개념도를 생략한다.

## 대지 검토

상단에는 도로명주소를 제목으로 표시한다. 바로 아래에 지번주소를 보조색(muted)으로, 다음 줄에 용도지역·대지면적·건물 용도를 청록색(primary)으로 표시한다. 도로명주소가 없으면 지번주소만 제목으로 쓴다. 오른쪽에는 ‘주소 변경’, ‘법규 검색’, ‘대지 자료 Excel’을 배치한다. 마지막 버튼을 주 행동으로 강조한다.

| 왼쪽 · 검토 결과 66% | 오른쪽 · 건축계획 34% |
| --- | --- |
| 건폐율 일반 상한 · 용적률 일반 상한 · 부설주차장 | 건축계획 제목과 사업 기준 |
| 추가 확인 건수와 항목별 바로가기 | 건물 용도와 수치 입력 |
| 검토 결과 / 원자료 전환, 항목별 상세 | 입력 안내와 관련 동작 |

두 열의 상단만 맞춘다. **건축계획 카드는 입력 내용만큼 높이를 갖는다.** 왼쪽 상세를 펼쳐도 오른쪽 카드를 늘리지 않는다. 넓은 화면에서는 스크롤할 때 위쪽 여백 16px을 두고 입력 카드를 고정한다. 카드 하단까지 접근할 수 없는 높이에서는 고정을 해제한다.

### 결과를 읽는 순서

1. **핵심 수치**를 같은 폭의 세 칸에 표시한다. 비율과 환산 면적은 함께 보여 준다. 예상 대수에는 ‘예상’을 붙이고 추가 조건을 바로 아래에 안내한다.
2. **추가 확인**에는 직접 판단, 확인 필요, 검토 필요, 일부 누락, 입력 필요, 부적합, 일반 상한 기준 초과, 조회 실패 항목을 모은다. 한도 산출과 일반 상한 기준 충족은 제외한다. 항목을 선택하면 검토 결과로 전환하고 해당 행을 펼쳐 포커스를 옮긴다. 본문 순서는 유지한다.
3. **검토 결과**는 용도와 규모 → 대지와 배치 → 주차 순으로 묶는다. 행은 항목명, 수치 또는 결론, 상태, 펼침 아이콘 순이다. 행 전체로 열고 닫으며 전체 펼치기와 접기도 제공한다.
4. **상세**에는 사용한 입력값, 계산 과정, 적용 조건과 추가 확인 이유를 해당 행 바로 아래에 둔다. 긴 조문과 별표는 별도 패널에서 읽는다.

건물 용도 상세에는 지역지구명만 제목으로 쓴다. 지정 근거가 없으면 자리도 비워 두지 않고 본문을 바로 이어서 표시한다.

### 건폐율·용적률 검토

- 검토 행에는 ‘건폐율·용적률’ 제목과 펼침 아이콘만 표시한다. 지표별 수치와 판정 상태는 상단 요약과 펼친 상세에서 보여 준다. 추가 확인 항목은 지표별로 세고 같은 행을 연다.
- 같은 필지와 법규 기준일에서 면적을 수정하면 영향을 받은 계산과 판정만 갱신한다. 응답을 기다리는 동안 이전 계획값과 차이는 지우고, 다른 지표의 결과와 기존 조문을 유지한다. 대지면적을 수정하면 두 지표를 갱신한다. 근거 내용이 바뀌면 새 조문을 반영한다.
- 주소 아래와 상세에는 계산에 사용한 대지면적과 출처를 같은 정밀도로 적는다. 토지대장은 ‘토지대장 기준 · 법정 제외 면적 미반영’, 직접 입력은 ‘입력’, 토지특성 면적만 있으면 ‘토지특성 참고 · 계산 미사용’으로 표시한다.
- 지표별 일반 상한, 최대 환산 면적, 계획 면적과 비율, 차이, 시행령 위임 범위, 조례 상한, 근거 법률 순으로 읽는다. 두 지표를 나란히 배치하고 상세 영역이 560px보다 좁으면 세로로 쌓는다. 시행령 위임 하한을 계획의 최저치로 표시하지 않는다.
- 시행령과 조례는 법령명·조문 번호 링크 바로 아래에 해당 호의 발췌문을 본문 크기로 표시한다. ‘근거 보기’ 버튼 없이 줄바꿈과 단서를 유지한다. 관할과 시행일은 그 아래에 보조 글자로 두고, 별도 시행본이 있으면 원문 링크를 함께 제공한다.
- 최대 환산 면적은 ‘대지면적 × 일반 상한(%)’, 계획 비율은 ‘계획 면적 × 100 ÷ 대지면적’ 산식과 함께 표시한다. 면적 차이는 ㎡, 비율 차이는 %p로 표시하고 ‘여유’, ‘초과’, ‘상한과 동일’을 구분한다. 기본 소수 둘째 자리로 표시하되 대지·입력 면적은 넷째 자리까지 보존하고 미세한 차이가 0으로 보이면 표시 정밀도를 높인다. 반올림한 값에는 ≈를 쓴다.
- 비교 결과는 API의 지표별 상태를 따른다. 계획 미입력 또는 비교 상태가 없는 구 응답에서는 한도·참고 정보만 제공한다. 분모만 없으면 ‘입력 필요’와 상한 비율을 표시한다. 보류된 지표에는 참고값과 사유를 남기고 전체 한도, 최대 면적, 여유·초과를 표시하지 않는다.
- 조회 실패, 자료 누락·근거 충돌·개정 미검증에 따른 ‘확인 필요’, 적용 조건이 남은 ‘직접 판단’, 단순 면적 누락의 ‘입력 필요’를 구분한다. 조례가 없으면 ‘시행령 위임 범위 … 이하 · 참고’, 미검증이면 변경 내역이 비어도 ‘현행 기준 확인 필요(참고)’로 표시한다. 조문 변경·삭제는 ‘개정 전 참고’, 폐지는 ‘폐지 전 참고’로 구분하고 법규 기준일, 종전 시행일, 대조·폐지 시행일을 구별한다. 조건별 후보는 조건·비율·근거를 같은 비중으로 보여 준다.
- 복수 용도지역은 직접 판단에 필요한 지역별 일반 상한과 근거, 추정 편입면적·비율, ‘추정 최소 부분’을 한 번씩 표시한다. 적용 방식이나 대지 전체 한도, 부분별 최대 면적을 자동 제시하지 않는다. 최소 부분은 서버가 지정한 경우에만 표시한다. 도형 누락·상충은 ‘확인 필요’와 사유를 표시하고 확인된 지역·조문을 보존한다.
- 공통 보류 사유와 일반 안내는 각각 한 번만 표시한다. 일반 안내만으로 비교를 보류하지 않는다. 복수 지역의 도형 자료가 있으면 “도형 자료로 추정한 편입면적입니다. 결정도에서 용도지역·지구·구역 경계와 적용 기준을 확인하세요.”를 표시한다. 면적을 수정했다면 기존 필지 비율로 환산한 값임을 알린다.

**공통 안내**

표시한 대지면적과 계획값을 기준으로 용도지역별 일반 상한만 비교합니다. 충족·초과는 인허가 판단이 아닙니다. 개별 고시나 특례에 따라 적용 기준이 달라질 수 있습니다. 최대 환산 면적은 배치·일조·주차 등을 반영한 실제 설계 가능 규모와 다를 수 있습니다.

### 건축계획 입력

하나의 카드 안에 다음 순서로 배치한다. 라벨은 항상 입력란 위에 두고 단위는 값 오른쪽에 고정한다.

| 왼쪽 입력 | 오른쪽 입력 |
| --- | --- |
| 건물 용도 | 왼쪽과 통합해 전체 폭 사용 |
| 대지면적 ㎡ | 왼쪽과 통합해 전체 폭 사용 |
| 건축면적 ㎡ | 연면적 ㎡ |
| 용적률 산정용 연면적 ㎡ | 왼쪽과 통합해 전체 폭 사용 |
| 주차장 면적 ㎡ | 왼쪽과 통합해 전체 폭 사용 |
| 지상 층수 층 | 지하 층수 층 |

면적 라벨 옆에 키보드로 열 수 있는 도움말을 제공한다.

- 대지면적은 토지대장을 기본값으로 두고 법정 제외 면적을 확인하도록 안내한다. 0 이하 또는 형식 오류는 두 지표 조회를 멈춘다.
- 건축면적은 선택 입력이다. 외벽 중심선과 법정 예외, 존치 건물 합산을 안내한다. 대지면적을 넘으면 경고하되 비교는 유지한다.
- 연면적은 같은 대지 모든 건축물 각 층의 바닥면적 합계다.
- 용적률 산정용 연면적은 선택 입력이다. 지하층과 지상 부속 주차용 면적 등 제외분을 반영해 입력한다. 연면적을 복사하거나 주차장 면적을 자동 차감하지 않는다. 단독 입력할 수 있다.
- 주차장 면적은 연면적에 포함된 주차시설 바닥면적만 입력한다. 산정용 연면적 또는 주차장 면적이 전체 연면적을 넘으면 해당 필드에 오류를 표시한다.

계획 면적은 0 이상, 정수 9자리·소수 4자리 이내로 받는다. 입력 중 빈 값과 숫자 0을 구분한다. 개별 계획값 오류는 해당 값만 조회에서 빼고 이전 판정을 지운다. 주소 변경으로 필지가 달라지면 대지면적과 두 선택 입력을 초기화한다. 필요한 값이 비면 영향을 받는 결과에 ‘—’와 ‘입력 필요’를 표시한다. 입력이 바뀌면 관련 수치와 펼쳐 둔 산식을 함께 갱신한다. 검토 결과와 원자료를 오가거나 법규 검색에서 복귀할 때 입력값과 펼친 항목을 유지한다.

## 상태와 오류 처리

상태는 **아이콘 + 한국어 상태명 + 옅은 배경**으로 표시한다. 칩의 글자는 진한 본문색을 쓰고, 아이콘과 배경에는 Ant Design의 의미별 토큰을 사용한다.

| 의미 | 표시 문구 | 아이콘 | 색상 계열 |
| --- | --- | --- | --- |
| 조회·입력·산출 정보 | 조회 대기, 조회 중, 조회 성공, 입력 필요, 해당 없음, 한도 산출 | 원 안의 빼기(조회 중은 회전 아이콘) | 중립 회색 배경 `#EDF2F3` |
| 적용 대상 | 해당 | 정보 | `colorInfo` |
| 추가 확인 | 직접 판단, 확인 필요, 검토 필요, 일부 누락 | 느낌표 | `colorWarning` |
| 적합 판정과 일반 상한 비교 | 적합, 일반 상한 기준 충족 | 체크 | `colorSuccess` |
| 조회 오류, 부적합 판정과 일반 상한 초과 | 조회 실패, 부적합, 일반 상한 기준 초과 | 닫기 | `colorError` |

‘한도 산출’은 기준값이 계산됐다는 의미다. ‘해당’은 적용 대상임을 뜻한다. ‘일반 상한 기준 충족’은 비교한 지표에만 해당한다. 인허가 적합 판정과 구분한다. 조회 실패 시 실패한 자료명과 중단된 작업을 알리고 입력값을 보존한 채 ‘다시 조회’를 제공한다. 조회하지 못한 항목을 ‘해당 없음’으로 처리하지 않는다.

## 원자료·법규·출력

- **원자료**에는 토지특성, 토지이용계획, 규제 법령정보, 행위제한정보, 층수·높이 관련 조문을 순서대로 제공한다. 자료별 조회 상태를 표시한다.
  - 토지특성에서는 PNU, 토지일련번호, 법정동, 지번을 생략한다. 용도지역은 표 전체 너비의 한 행에 표시한다. 중복과 ‘지정되지않음’을 제외한 지역명을 원자료 순서대로 ‘ · ’로 구분해 접힌 상태의 요약에도 표시한다.
  - 토지이용계획은 저촉여부, 용도지역지구명, 등록일자를 표시한다. 현재 대지의 데이터 기준일이 모두 같으면 표 위에 한 번만 표시한다. 날짜가 다르거나 일부 누락되면 행별로 표시한다. 좁은 화면에서는 날짜를 용도지역지구명 아래에 둔다.
  - 행위제한정보 카드의 ‘조건·예외사항’ 목록은 ‘토지이용’과 같은 본문 서체(14px / 22px, 굵기 400)로 표시한다. 목록 안의 법령 별표는 고정폭 서체와 원문 줄 맞춤을 유지한다.
  - 적용 건축 조례는 조례명과 시행일을 표시한다. 공포번호는 조문 링크의 판본 식별에 사용한다.
- **대지 자료 Excel**은 앞의 네 자료를 각각 한 시트로 구성한다. 주소, 시트명, 준비 상태를 먼저 보여 준다. 건축계획과 설계 검토 결과가 포함되지 않음을 안내한다. 자료가 준비되지 않으면 내려받기를 비활성화하고 이유를 표시한다.
- **법규 검색**은 이름과 본문 중 검색 범위를 선택한다. 결과는 법령, 자치법규, 법령해석례로 구분한다. 추천 검색어는 검색창 아래에 항상 보여 주고, 검색 후에는 검색어와 결과 건수를 표시한다.
- **근거 자료**는 건폐율·용적률 상세에서는 본문에 바로 표시한다. 별도 패널이 필요한 항목은 오른쪽에서 열리는 폭 `min(540px, 100vw)`의 Drawer를 쓴다. 법령명, 조문 번호, 관할, 시행일, 공식 원문 링크를 본문과 구분한다. 항·호·목과 단서의 순서를 유지한다. 닫으면 이전 검토 위치로 돌아간다.
- **운영 화면**은 별도 헤더와 왼쪽 224px 메뉴를 쓴다. 조례 목록에서 근거 대조 패널을 연다. 법령 개정 이력은 이 영역에서 관리한다.

## 접근성

일반 텍스트 명암비는 4.5:1 이상으로 유지한다. 입력마다 라벨을 연결하고 아이콘 전용 버튼에는 동작 이름을 제공한다. 키보드 포커스는 깊은 청록색 2px 선과 2px 간격으로 표시한다. 펼침 상태와 현재 메뉴를 보조 기술에 전달한다. 계산 결과 변경은 입력 포커스를 옮기지 않고 알린다. 패널은 키보드로 닫을 수 있고 닫은 뒤 호출한 요소로 포커스를 돌린다.

## 구현 기준

React와 Ant Design을 유지한다. 공통값은 [theme.ts](./src/lib/theme.ts)의 `token`, 컴포넌트별 설정은 `components`에 모은다. Tailwind CSS는 배치·크기·간격·반응형에 사용한다. 추가 스타일은 [index.css](./src/index.css)의 `@layer archi`에서 Ant Design 변수를 참조한다.

### 화면 검수

- [ ] 1280px에서 결과를 펼쳐도 입력 카드 높이가 유지되고 마지막 입력란까지 접근할 수 있다.
- [ ] 390px와 320px에서 주소, 상태명, 수치와 단위가 잘리지 않고 입력 바로가기가 동작한다.
- [ ] 면적 변경 후 원자료와 근거 패널을 오가도 값, 계산 근거, 펼침 상태가 일치한다.
- [ ] 입력 누락, 조회 실패, 해당 없음, 한도 산출, 적합이 문구만으로 구별된다.
- [ ] 원문 확인 경고의 유무에 따라 안내 블록이 중복이나 빈 영역 없이 바뀌며, 좁은 카드에서도 재시도와 상세 보기 동작을 사용할 수 있다.
- [ ] 키보드로 검색, 결과 펼치기, 패널 열기와 복귀, 별표 스크롤이 가능하다.
- [ ] 일반 사용자 메뉴에 법령 개정과 조례 관리가 없고, 대지 자료 Excel의 출력 범위가 명확하다.
