import type {ThemeConfig} from 'antd'

const INK = '#111111'
const INK_ACTIVE = '#242424'
const BODY = '#374151'
const MUTED = '#6b7280'
const HAIRLINE = '#e5e7eb'
const SURFACE = '#f5f5f5'

/**
 * Cal.com 디자인(getdesign.md/cal)의 색과 모서리를 antd 토큰으로 옮긴 테마.
 * 성공·경고·오류·안내 색은 판정 결과를 나타내므로 antd 기본값을 그대로 쓴다.
 */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: INK,
    colorPrimaryHover: BODY,
    colorPrimaryActive: INK_ACTIVE,
    // antd가 검은색에서 만드는 옅은 색은 짙은 회색이라 선택된 항목의 글자가 묻힌다.
    colorPrimaryBg: SURFACE,
    colorPrimaryBgHover: HAIRLINE,
    colorPrimaryBorder: HAIRLINE,
    colorPrimaryBorderHover: MUTED,
    controlOutline: 'rgba(17, 17, 17, 0.08)',
    // 링크가 본문과 같은 검은색이므로 밑줄로 구분한다.
    colorLink: INK,
    colorLinkHover: BODY,
    colorLinkActive: INK_ACTIVE,
    linkDecoration: 'underline',
    linkHoverDecoration: 'underline',
    colorText: INK,
    colorTextSecondary: BODY,
    colorTextTertiary: MUTED,
    colorBorder: HAIRLINE,
    colorBorderSecondary: HAIRLINE,
    colorBgLayout: '#f8f9fa',
    borderRadius: 8,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
  },
  components: {
    Button: {fontWeight: 600},
    Form: {itemMarginBottom: 0},
    // 기본 바탕색은 페이지 배경과 같아 보이지 않는다.
    Segmented: {trackBg: HAIRLINE},
  },
}
