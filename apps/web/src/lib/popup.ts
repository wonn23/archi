interface PopupSize {
  width: number
  height: number
}

// 브라우저 창 위쪽 가장자리에서 떨어뜨릴 거리(px).
const POPUP_TOP_OFFSET = 80

/** 팝업을 지금 브라우저 창의 가로 중앙, 위쪽에 놓는 window.open 옵션. 화면보다 크면 화면에 맞춘다. */
export const popupFeatures = (size: PopupSize): string => {
  const width = Math.min(size.width, window.screen.availWidth)
  const height = Math.min(
    size.height,
    window.screen.availHeight - POPUP_TOP_OFFSET,
  )
  const left = window.screenX + (window.outerWidth - width) / 2
  const top = window.screenY + POPUP_TOP_OFFSET
  return [
    `width=${width}`,
    `height=${height}`,
    `left=${Math.round(left)}`,
    `top=${Math.round(top)}`,
    'scrollbars=yes',
    'resizable=yes',
  ].join(',')
}
