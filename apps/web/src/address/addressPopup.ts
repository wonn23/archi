import type {Address, JusoPopupMessage} from '@archi/types'

// api 페이지가 승인키로 juso.go.kr 주소 검색 화면을 열고, 선택 결과도 api가 받아 postMessage로 보낸다.
const POPUP_PATH = '/api/addresses/popup'
const POPUP_NAME = 'archi-juso-popup'
const POPUP_WIDTH = 570
const POPUP_HEIGHT = 420
// 브라우저 창 위쪽 가장자리에서 떨어뜨릴 거리(px).
const POPUP_TOP_OFFSET = 80

/** 팝업을 지금 브라우저 창의 가로 중앙, 위쪽에 놓는 window.open 옵션. */
const popupFeatures = (): string => {
  const left = window.screenX + (window.outerWidth - POPUP_WIDTH) / 2
  const top = window.screenY + POPUP_TOP_OFFSET
  return [
    `width=${POPUP_WIDTH}`,
    `height=${POPUP_HEIGHT}`,
    `left=${Math.round(left)}`,
    `top=${Math.round(top)}`,
    'scrollbars=yes',
    'resizable=yes',
  ].join(',')
}

const isPopupMessage = (data: unknown): data is JusoPopupMessage => {
  return (data as JusoPopupMessage | null)?.type === 'archi:juso-popup'
}

/**
 * juso.go.kr 주소 검색 팝업 창을 연다.
 * 선택한 주소를, 선택 없이 창을 닫으면 null을 Promise로 돌려준다.
 */
export const openAddressPopup = (): Promise<Address | null> => {
  const popup = window.open(POPUP_PATH, POPUP_NAME, popupFeatures())
  if (!popup) {
    return Promise.reject(
      new Error('팝업이 차단되었습니다. 브라우저에서 팝업을 허용해 주세요.'),
    )
  }
  popup.focus()

  return new Promise((resolve) => {
    const finish = (address: Address | null) => {
      window.removeEventListener('message', onMessage)
      window.clearInterval(closedTimer)
      resolve(address)
    }
    const onMessage = (event: MessageEvent) => {
      if (event.source !== popup || event.origin !== window.location.origin)
        return
      if (isPopupMessage(event.data)) finish(event.data.address)
    }
    // 창 닫힘은 이벤트가 없어 주기적으로 확인한다.
    const closedTimer = window.setInterval(() => {
      if (popup.closed) finish(null)
    }, 500)
    window.addEventListener('message', onMessage)
  })
}
