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
  const roadAddr = [result.roadAddrPart1, result.roadAddrPart2]
    .filter(Boolean)
    .join(' ')
  return toAddress({...result, roadAddr})
}

/** `<script>` 안에 넣어도 태그가 닫히지 않도록 `<`를 이스케이프한 JSON. */
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c')
}

function page(script: string): string {
  return `<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><title>주소 검색</title></head><body><script>${script}</script></body></html>`
}

/** 팝업 API 주소. 승인키와 returnUrl을 POST하면 주소 검색 화면이 열린다. */
export const JUSO_POPUP_URL =
  'https://business.juso.go.kr/addrlink/addrLinkUrl.do'

/**
 * web이 팝업 창으로 여는 페이지. 승인키를 담은 폼을 juso.go.kr에 바로 제출한다.
 * returnUrl은 브라우저가 이 페이지를 연 origin(web 개발 서버 프록시 포함)으로 만든다.
 */
export function popupOpenPage(confmKey: string, returnPath: string): string {
  const fields = {confmKey, resultType: '4', useDetailAddr: 'N'}
  return page(`
const form = document.createElement('form')
form.method = 'post'
form.action = ${scriptJson(JUSO_POPUP_URL)}
form.acceptCharset = 'utf-8'
const fields = {...${scriptJson(fields)}, returnUrl: location.origin + ${scriptJson(returnPath)}}
for (const [name, value] of Object.entries(fields)) {
  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = name
  input.value = value
  form.appendChild(input)
}
document.body.appendChild(form)
form.submit()
`)
}

/** juso.go.kr이 선택 결과를 POST하면 돌려주는 페이지. 결과를 팝업을 연 web 창에 보내고 닫는다. */
export function popupResultPage(address: Address): string {
  const message: JusoPopupMessage = {type: 'archi:juso-popup', address}
  return page(`
window.opener?.postMessage(${scriptJson(message)}, location.origin)
window.close()
`)
}
