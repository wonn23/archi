import {describe, expect, it} from 'vitest'
import {DataGoResponseError, DataGoResultError} from '@/common/errors/data-go.error'
import {assertNoGatewayError, dataGoItems, decodeBody, parseXml} from './utils/data-go'

const ok = (items: string) =>
  parseXml(
    `<response><header><resultCode>0</resultCode><resultMsg>OK</resultMsg></header><body><items>${items}</items><totalCount>1</totalCount></body></response>`,
  )

describe('decodeBody', () => {
  it('Content-Type의 charset으로 디코딩한다', () => {
    const bytes = new Uint8Array([0xc1, 0xa6]).buffer // EUC-KR '제'
    expect(decodeBody(bytes, 'application/xml;charset=euc-kr')).toBe('제')
  })

  it('charset이 없거나 모르는 값이면 UTF-8로 읽는다', () => {
    const bytes = new TextEncoder().encode('제').buffer as ArrayBuffer
    expect(decodeBody(bytes, 'application/xml')).toBe('제')
    expect(decodeBody(bytes, null)).toBe('제')
    expect(decodeBody(bytes, 'text/xml;charset=nope')).toBe('제')
  })
})

describe('parseXml', () => {
  it('값을 문자열 그대로 두어 앞자리 0을 지킨다', () => {
    expect(parseXml('<a><b>03651</b></a>')).toEqual({a: {b: '03651'}})
  })

  it('목록 태그는 한 건만 와도 배열로 읽는다', () => {
    const doc = ok('<item><UCODE>UQA122</UCODE></item>')
    expect(dataGoItems(doc)).toEqual({item: [{UCODE: 'UQA122'}]})
  })
})

describe('assertNoGatewayError', () => {
  it('게이트웨이 오류는 포털이 보낸 사유와 코드를 담아 DataGoResultError로 던진다', () => {
    const doc = parseXml(
      '<OpenAPI_ServiceResponse><cmmMsgHeader><errMsg>SERVICE_KEY_IS_NOT_REGISTERED_ERROR</errMsg><returnAuthMsg>등록되지 않은 서비스키</returnAuthMsg><returnReasonCode>30</returnReasonCode></cmmMsgHeader></OpenAPI_ServiceResponse>',
    )
    expect(() => assertNoGatewayError(doc)).toThrow(DataGoResultError)
    expect(() => assertNoGatewayError(doc)).toThrow(
      '등록되지 않은 서비스키 (SERVICE_KEY_IS_NOT_REGISTERED_ERROR)',
    )
  })

  it('정상 응답과 XML이 아닌 응답은 통과시킨다', () => {
    expect(() => assertNoGatewayError(ok(''))).not.toThrow()
    expect(() => assertNoGatewayError(null)).not.toThrow()
  })
})

describe('dataGoItems', () => {
  it('결과가 없으면(빈 items, NODATA_ERROR) undefined를 돌려준다', () => {
    expect(dataGoItems(ok(''))).toBeUndefined()
    const noData = parseXml(
      '<response><header><resultCode>3</resultCode><resultMsg>NODATA_ERROR</resultMsg></header><body></body></response>',
    )
    expect(dataGoItems(noData)).toBeUndefined()
  })

  it('서비스 오류는 포털이 보낸 메시지와 코드를 담아 DataGoResultError로 던진다', () => {
    const doc = parseXml(
      '<?xml version="1.0" encoding="EUC-KR"?><response><ERROR_CODE>11</ERROR_CODE><ERROR_MSG>NO_MANDATORY_REQUEST__PARAMETER_ERROR</ERROR_MSG></response>',
    )
    expect(() => dataGoItems(doc)).toThrow(DataGoResultError)
    expect(() => dataGoItems(doc)).toThrow('NO_MANDATORY_REQUEST__PARAMETER_ERROR (11)')
  })

  it('header의 결과코드가 0도 3도 아니면 DataGoResultError로 던진다', () => {
    const doc = parseXml(
      '<response><header><resultCode>10</resultCode><resultMsg>INVALID_REQUEST_PARAMETER_ERROR</resultMsg></header></response>',
    )
    expect(() => dataGoItems(doc)).toThrow('INVALID_REQUEST_PARAMETER_ERROR (10)')
  })

  it('형식이 다른 응답은 DataGoResponseError로 던진다', () => {
    expect(() => dataGoItems(null)).toThrow(DataGoResponseError)
    expect(() => dataGoItems(parseXml('<html><body>error</body></html>'))).toThrow(
      DataGoResponseError,
    )
  })
})
