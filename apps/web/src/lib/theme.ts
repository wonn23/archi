import type {ThemeConfig} from 'antd'

const INK = '#0c191a'
const SOFT_BLUE = '#c9e0fc'
const TEAL = '#0b6b86'
const TEAL_HOVER = '#08556b'
const TEAL_ACTIVE = '#074555'
const BODY = '#344b50'
const MUTED = '#566b70'
const PLACEHOLDER = '#667a80'
const HAIRLINE = '#d8e4e6'
const LAYOUT = '#f4f8f9'
const SURFACE = '#e8f0f2'
const CONTROL_RADIUS = 8
const controlCorners = {
  borderRadiusLG: CONTROL_RADIUS,
  borderRadiusSM: CONTROL_RADIUS,
}

/**
 * HP Soft Blue를 선택 배경에 쓰고 글자와 조작 요소는 청록색으로 대비를 확보한다.
 * 성공·경고·오류·안내 색은 판정 결과를 나타내므로 antd 기본값을 그대로 쓴다.
 */
export const theme: ThemeConfig = {
  token: {
    colorPrimary: TEAL,
    colorPrimaryHover: TEAL_HOVER,
    colorPrimaryActive: TEAL_ACTIVE,
    colorPrimaryBg: SOFT_BLUE,
    colorPrimaryBgHover: '#b8dce6',
    colorPrimaryBorder: SOFT_BLUE,
    colorPrimaryBorderHover: TEAL_HOVER,
    controlOutline: SOFT_BLUE,
    lineWidthFocus: 2,
    colorLink: TEAL,
    colorLinkHover: TEAL_HOVER,
    colorLinkActive: TEAL_ACTIVE,
    linkDecoration: 'underline',
    linkHoverDecoration: 'underline',
    colorText: INK,
    colorTextSecondary: BODY,
    colorTextTertiary: MUTED,
    colorTextPlaceholder: PLACEHOLDER,
    colorBorder: '#71878d',
    colorBorderSecondary: HAIRLINE,
    colorBgLayout: LAYOUT,
    colorBgContainer: '#ffffff',
    fontFamily:
      '"Pretendard Variable", Pretendard, -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
    fontFamilyCode: 'D2Coding, ui-monospace, monospace',
    fontSize: 14,
    lineHeight: 22 / 14,
    fontSizeSM: 12,
    lineHeightSM: 18 / 12,
    fontSizeLG: 16,
    fontWeightStrong: 600,
    fontSizeHeading2: 28,
    lineHeightHeading2: 36 / 28,
    fontSizeHeading3: 24,
    lineHeightHeading3: 32 / 24,
    controlHeightSM: 32,
    controlHeight: 40,
    controlHeightLG: 48,
    borderRadius: CONTROL_RADIUS,
    borderRadiusLG: 12,
    borderRadiusSM: 6,
  },
  components: {
    Alert: {
      containerBorderRadius: 12,
      defaultPadding: 16,
      withDescriptionPadding: 16,
      colorInfoBg: LAYOUT,
      colorInfoBorder: HAIRLINE,
    },
    Button: {...controlCorners, fontWeight: 600, primaryShadow: 'none'},
    Input: controlCorners,
    InputNumber: controlCorners,
    Select: controlCorners,
    Card: {headerFontSize: 18},
    Form: {itemMarginBottom: 0},
    Slider: {
      railBg: HAIRLINE,
      railHoverBg: HAIRLINE,
      trackBg: TEAL,
      trackHoverBg: TEAL_HOVER,
      handleColor: TEAL,
      handleActiveColor: TEAL_HOVER,
    },
    Segmented: {
      trackBg: SURFACE,
      itemSelectedBg: SOFT_BLUE,
      itemSelectedColor: TEAL_HOVER,
    },
  },
}
