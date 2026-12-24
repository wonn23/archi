import type {MouseEvent} from 'react'
import {popupFeatures} from '@/lib/popup'

const POPUP_NAME = 'archi-law-source'
const POPUP_SIZE = {width: 1000, height: 800}

/**
 * 법제처 원문 링크를 탭이 아니라 따로 뜨는 창으로 연다. 이미 연 창이 있으면 그 창에 다시 보여 준다.
 * 팝업이 차단되거나 새 탭으로 열려고 누른 것(⌘·Ctrl·Shift)이면 링크가 원래대로 새 탭에서 열린다.
 */
export const openLawSourcePopup = (
  event: MouseEvent<HTMLAnchorElement>,
): void => {
  const {currentTarget, metaKey, ctrlKey, shiftKey} = event
  if (metaKey || ctrlKey || shiftKey) return
  const popup = window.open(
    currentTarget.href,
    POPUP_NAME,
    popupFeatures(POPUP_SIZE),
  )
  if (!popup) return
  event.preventDefault()
  popup.focus()
}
