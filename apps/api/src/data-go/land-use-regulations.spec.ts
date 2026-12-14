import {describe, expect, it} from 'vitest'
import {parseXml} from './utils/data-go'
import {landUseRegulationsUrl, parseLandUseRegulations} from './utils/land-use-regulations'

const doc = (items: string) =>
  parseXml(
    `<response><header><resultCode>0</resultCode><resultMsg>OK</resultMsg></header><body><items>${items}</items><totalCount>2</totalCount></body></response>`,
  )

/** 해당 행위의 규제 정보가 없는 지역지구. */
const NOT_FOUND = `<item><UNAME>절대보호구역</UNAME><UCODE_REF_LAW_CD>00000000010619000080001001000000</UCODE_REF_LAW_CD>
<UCODE_REF_LAW_NM>교육환경 보호에 관한 법률 제8조 제1항 제1호 교육환경보호구역의 설정 등</UCODE_REF_LAW_NM><UCODE>UOA110</UCODE>
<actRegList><luInfoList><NODE_DESC>검색결과 없음</NODE_DESC></luInfoList></actRegList></item>`

const ALLOWED = `<item><UNAME>제2종일반주거지역</UNAME><UCODE_REF_LAW_CD>00000000009419000300000001002002</UCODE_REF_LAW_CD><UCODE>UQA122</UCODE>
<actRegList><ACT_NM>건축</ACT_NM><REG_NM>가능</REG_NM><QNODE_CONDS><RNUM>UQA122260000000016</RNUM></QNODE_CONDS>
<luInfoList><NODE_DESC>다세대주택</NODE_DESC><LU_REF_LAW_NM1>건축법 시행령 별표 1 제2호다목</LU_REF_LAW_NM1><DEF_REF>- 주택으로 쓰는 1개 동의 바닥면적 합계가 660제곱미터 이하</DEF_REF></luInfoList>
</actRegList></item>`

const CONDITION = `<QnodeCond><QNODE_DESC>경관관리 등을 위하여 도시·군계획조례로 건축물의 층수를 제한하는 경우에는 그 층수 이하의 건축물로 한정한다</QNODE_DESC>
<RNUM>UQA122260000000016</RNUM></QnodeCond>`

describe('landUseRegulationsUrl', () => {
  it('지역지구코드를 쉼표로 이어 보내고 토지이용행위명을 넣는다', () => {
    const url = new URL(
      landUseRegulationsUrl({areaCd: '26290', ucodeList: ['UQA122', 'UOA110'], landUseNm: '다세대주택'}, 'KEY'),
    )
    expect(url.origin + url.pathname).toBe(
      'https://apis.data.go.kr/1613000/arLandUseInfoService/DTarLandUseInfo',
    )
    expect(Object.fromEntries(url.searchParams)).toEqual({
      serviceKey: 'KEY',
      areaCd: '26290',
      ucodeList: 'UQA122,UOA110',
      landUseNm: '다세대주택',
    })
  })
})

describe('parseLandUseRegulations', () => {
  it('행위의 RNUM으로 item 바깥의 조건·예외사항을 이어 붙인다', () => {
    expect(parseLandUseRegulations(doc(ALLOWED + CONDITION))).toEqual([
      {
        ucode: 'UQA122',
        uname: '제2종일반주거지역',
        ucodeRefLawCd: '00000000009419000300000001002002',
        ucodeRefLawNm: undefined,
        acts: [
          {
            actNm: '건축',
            regNm: '가능',
            conditions: [
              '경관관리 등을 위하여 도시·군계획조례로 건축물의 층수를 제한하는 경우에는 그 층수 이하의 건축물로 한정한다',
            ],
            landUses: [
              {
                nodeDesc: '다세대주택',
                refLaws: ['건축법 시행령 별표 1 제2호다목'],
                defRef: '- 주택으로 쓰는 1개 동의 바닥면적 합계가 660제곱미터 이하',
              },
            ],
          },
        ],
      },
    ])
  })

  it('규제 정보가 없는 지역지구(검색결과 없음)는 acts를 빈 배열로 둔다', () => {
    const [regulation] = parseLandUseRegulations(doc(NOT_FOUND))
    expect(regulation.ucode).toBe('UOA110')
    expect(regulation.ucodeRefLawNm).toBe('교육환경 보호에 관한 법률 제8조 제1항 제1호 교육환경보호구역의 설정 등')
    expect(regulation.acts).toEqual([])
  })

  it('지역지구가 여러 개면 각각 돌려준다', () => {
    const regulations = parseLandUseRegulations(doc(NOT_FOUND + ALLOWED + CONDITION))
    expect(regulations.map((r) => [r.ucode, r.acts.length])).toEqual([
      ['UOA110', 0],
      ['UQA122', 1],
    ])
  })

  it('조건·예외사항 원문이 없는 RNUM은 건너뛴다', () => {
    const [regulation] = parseLandUseRegulations(doc(ALLOWED))
    expect(regulation.acts[0].conditions).toEqual([])
  })

  it('결과가 없으면 빈 배열을 돌려준다', () => {
    expect(parseLandUseRegulations(doc(''))).toEqual([])
  })
})
