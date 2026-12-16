import {describe, expect, it} from 'vitest'
import {
  fromPopup,
  type JusoPopupResult,
  popupOpenPage,
  popupResultPage,
} from './utils/juso-popup'

const RESULT: JusoPopupResult = {
  roadAddrPart1: '서울특별시 종로구 세종대로 209',
  roadAddrPart2: '(세종로)',
  jibunAddr: '서울특별시 종로구 세종로 1-68',
  zipNo: '03171',
  bdNm: '정부서울청사',
  bdMgtSn: '1111011900100010068000001',
  admCd: '1111011900',
  mtYn: '0',
  lnbrMnnm: '1',
  lnbrSlno: '68',
}

describe('fromPopup', () => {
  it('팝업 결과를 Address로 바꾸고 PNU를 만든다', () => {
    expect(fromPopup(RESULT)).toEqual({
      id: '1111011900100010068000001',
      roadAddress: '서울특별시 종로구 세종대로 209 (세종로)',
      jibunAddress: '서울특별시 종로구 세종로 1-68',
      zipCode: '03171',
      buildingName: '정부서울청사',
      pnu: '1111011900100010068',
    })
  })

  it('참고항목이 없으면 도로명주소 뒤에 공백을 붙이지 않는다', () => {
    expect(fromPopup({...RESULT, roadAddrPart2: ''}).roadAddress).toBe(
      '서울특별시 종로구 세종대로 209',
    )
  })
})

describe('popupResultPage', () => {
  it('결과 페이지는 주소 안의 태그로 스크립트가 닫히지 않게 한다', () => {
    const html = popupResultPage(fromPopup({...RESULT, bdNm: '</script><b>'}))
    expect(html).not.toContain('</script><b>')
    expect(html.match(/<\/script>/g)).toHaveLength(1)
  })
})

describe('popupOpenPage', () => {
  it('승인키와 returnUrl 경로를 담아 juso.go.kr에 폼을 제출한다', () => {
    const html = popupOpenPage('TEST_KEY', '/api/addresses/popup')
    expect(html).toContain(
      '"https://business.juso.go.kr/addrlink/addrLinkUrl.do"',
    )
    expect(html).toContain('"confmKey":"TEST_KEY"')
    expect(html).toContain('location.origin + "/api/addresses/popup"')
  })

  it('승인키 안의 태그로 스크립트가 닫히지 않게 한다', () => {
    const html = popupOpenPage('</script><b>', '/api/addresses/popup')
    expect(html.match(/<\/script>/g)).toHaveLength(1)
  })
})
