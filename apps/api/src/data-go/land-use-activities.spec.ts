import {describe, expect, it} from 'vitest'
import {parseXml} from './utils/data-go'
import {landUseActivitiesUrl, parseLandUseActivities} from './utils/land-use-activities'

describe('landUseActivitiesUrl', () => {
  it('한 번에 최대 건수를 요청한다', () => {
    const url = new URL(landUseActivitiesUrl({landUseNm: '주택'}, 'KEY'))
    expect(url.origin + url.pathname).toBe(
      'https://apis.data.go.kr/1613000/arLandUseInfoService/DTsearchLunCd',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      serviceKey: 'KEY',
      landUseNm: '주택',
      numOfRows: '1000',
      pageNum: '1',
    })
  })
})

describe('parseLandUseActivities', () => {
  it('행위명과 코드를 돌려주고 코드의 앞자리 0을 지킨다', () => {
    const doc = parseXml(
      '<response><header><resultCode>0</resultCode><resultMsg>OK</resultMsg></header><body><items><item><LUN_NM>공동주택</LUN_NM><LUN_CD>03651</LUN_CD></item><item><LUN_NM>다세대주택</LUN_NM><LUN_CD>03360</LUN_CD></item></items><numOfRows>1000</numOfRows><pageNo>1</pageNo><totalCount>31</totalCount></body></response>',
    )
    expect(parseLandUseActivities(doc)).toEqual([
      {lunNm: '공동주택', lunCd: '03651'},
      {lunNm: '다세대주택', lunCd: '03360'},
    ])
  })

  it('찾은 행위가 없으면(NODATA_ERROR) 빈 배열을 돌려준다', () => {
    const doc = parseXml(
      '<response><header><resultCode>3</resultCode><resultMsg>NODATA_ERROR</resultMsg></header><body></body></response>',
    )
    expect(parseLandUseActivities(doc)).toEqual([])
  })
})
