/** 주소기반산업지원서비스 팝업 API의 결과 페이지와 결과 변환. */
import type {Address, JusoPopupMessage} from '@archi/types'
import {toAddress} from './juso'

/** 팝업이 returnUrl로 POST하는 필드 중 Address에 쓰는 것. */
export interface JusoPopupResult {
  roadAddrPart1: string
  roadAddrPart2: string
  jibunAddr: string
  zipNo: string
  bdNm: string
  bdMgtSn: string
  admCd: string
  mtYn: string
  lnbrMnnm: string
  lnbrSlno: string
}

export function fromPopup(result: JusoPopupResult): Address {
  // 검색 API의 roadAddr는 "도로명주소 (참고항목)"이므로 같은 모양으로 합친다.
  const roadAddr = [result.roadAddrPart1, result.roadAddrPart2].filter(Boolean).join(' ')
  return toAddress({...result, roadAddr})
}

/** `<script>` 안에 넣어도 태그가 닫히지 않도록 `<`를 이스케이프한 JSON. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function page(script: string): string {
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>주소 검색</title></head><body><script>${script}</script></body></html>`
}

/** juso.go.kr이 선택 결과를 POST하면 돌려주는 페이지. 결과를 연 창에 보내고 닫는다. */
export function popupResultPage(address: Address): string {
  const message: JusoPopupMessage = {type: 'archi:juso-popup', address}
  return page(`
window.opener?.postMessage(${scriptJson(message)}, location.origin)
window.close()
`)
}
