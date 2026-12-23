import {EumResponseError, EumResultError} from '@/common/errors/eum.error'
import {describe, expect, it} from 'vitest'
import {devPermitsParams, parseDevPermits} from './utils/dev-permits'
import {eumUrl, toEumDocument} from './utils/eum'
import {parseLandUseNames} from './utils/land-use-names'
import {parseLaws} from './utils/laws'
import {noticesParams, parseNotices} from './utils/notices'
import {parseRegulations, regulationsParams} from './utils/regulations'
import {parseZones} from './utils/zones'

// 매뉴얼(eum_api_manual v1.2)의 응답 예시를 줄여 쓴 것이다.
const xml = (text: string) => toEumDocument(text)

describe('eumUrl', () => {
  it('서비스별 마지막 경로에 연계 ID·key와 값이 있는 파라미터만 붙인다', () => {
    const url = eumUrl(
      'ZONES',
      {areaCd: '26290', type: 'S', uname: undefined},
      {id: 'abc', key: 'k1'},
    )
    expect(url).toBe(
      'https://api.eum.go.kr/web/Rest/OP/searchZone?id=abc&key=k1&areaCd=26290&type=S',
    )
  })
})

describe('parseZones', () => {
  it('지역지구 코드·이름·법률을 JSON 목록으로 바꾼다', () => {
    const doc = xml(`<response><totalSize>2</totalSize>
      <ZoneCd><UCODE>UQA110</UCODE><UNAME>전용주거지역</UNAME><LAW_CD>0001</LAW_CD><LAW_NM>「국토계획법 시행령」</LAW_NM></ZoneCd>
      <ZoneCd><UCODE>UQA100</UCODE><UNAME>주거지역</UNAME><LAW_CD>0002</LAW_CD><LAW_NM>「국토계획법」</LAW_NM></ZoneCd>
    </response>`)
    expect(parseZones(doc)).toEqual({
      totalCount: 2,
      items: [
        {
          ucode: 'UQA110',
          uname: '전용주거지역',
          lawCode: '0001',
          lawName: '「국토계획법 시행령」',
        },
        {
          ucode: 'UQA100',
          uname: '주거지역',
          lawCode: '0002',
          lawName: '「국토계획법」',
        },
      ],
    })
  })

  it('한 건만 와도 배열로 돌려준다', () => {
    const doc = xml(
      `<response><totalSize>1</totalSize><ZoneCd><UCODE>UQA110</UCODE><UNAME>전용주거지역</UNAME></ZoneCd></response>`,
    )
    expect(parseZones(doc).items).toHaveLength(1)
  })

  it('결과가 없으면 빈 목록이다', () => {
    expect(
      parseZones(xml('<response><totalSize>0</totalSize></response>')),
    ).toEqual({totalCount: 0, items: []})
    expect(parseZones(xml('<response/>'))).toEqual({totalCount: 0, items: []})
  })
})

describe('parseLaws', () => {
  it('법령 내용과 표기 순서를 읽는다', () => {
    const doc = xml(`<response><totalSize>469</totalSize>
      <EumLaw><UCODE>UEA120</UCODE><UNAME>농업보호구역</UNAME><LAW_CONTENTS>국토의 계획 및 이용에 관한 법률 제76조</LAW_CONTENTS><LAW_LEVEL>0</LAW_LEVEL><LAW_FULL_CD>00000000009294000760000000000000</LAW_FULL_CD></EumLaw>
    </response>`)
    expect(parseLaws(doc)).toEqual({
      totalCount: 469,
      items: [
        {
          ucode: 'UEA120',
          uname: '농업보호구역',
          lawContents: '국토의 계획 및 이용에 관한 법률 제76조',
          lawLevel: 0,
          lawFullCode: '00000000009294000760000000000000',
        },
      ],
    })
  })

  it('두 번 이스케이프된 꺾쇠를 원래 글자로 되돌린다', () => {
    const doc = xml(
      '<response><EumLaw><LAW_CONTENTS>제83조 &amp;lt;개정 2014.1.14.&amp;gt;</LAW_CONTENTS></EumLaw></response>',
    )
    expect(parseLaws(doc).items[0]?.lawContents).toBe('제83조 <개정 2014.1.14.>')
  })
})

describe('parseLandUseNames', () => {
  it('코드의 앞자리 0을 지키고 페이지 정보를 담는다', () => {
    const doc =
      xml(`<response><totalSize>93</totalSize><totalPage>10</totalPage><listSize>10</listSize><pageNo>1</pageNo>
      <LunCd><LUN_NM>아스콘공장</LUN_NM><LUN_CD>02035</LUN_CD><RNUM>10</RNUM></LunCd>
    </response>`)
    expect(parseLandUseNames(doc)).toEqual({
      totalCount: 93,
      pageNo: 1,
      totalPages: 10,
      items: [{lunNm: '아스콘공장', lunCd: '02035', rowNo: 10}],
    })
  })
})

describe('parseRegulations', () => {
  const doc = xml(`<response><ActReg>
      <UNAME>자연녹지지역</UNAME><UCODE_REF_LAW_CD>0009419</UCODE_REF_LAW_CD><UCODE_REF_LAW_NM>국토계획법 시행령 제31조</UCODE_REF_LAW_NM><UCODE>UQA430</UCODE>
      <actRegList><ACT_NM>건축</ACT_NM><REG_NM>가능</REG_NM>
        <QNODE_CONDS><item>05642</item><item>17352</item></QNODE_CONDS>
        <luInfoList><NODE_DESC>창고</NODE_DESC><LU_REF_LAW_NM1>건축법 시행령 </LU_REF_LAW_NM1><DEF_REF>물품저장시설</DEF_REF></luInfoList>
      </actRegList>
      <actRegList><ACT_NM>건축</ACT_NM><REG_NM>불가능</REG_NM></actRegList>
    </ActReg>
    <QnodeCond><QNODE_DESC>4층 이하의 건축물에 한한다.</QNODE_DESC><RNUM>05642</RNUM></QnodeCond>
    <QnodeCond><QNODE_DESC>농업ㆍ임업ㆍ축산업ㆍ수산업용에 한한다.</QNODE_DESC><RNUM>17352</RNUM></QnodeCond>
  </response>`)

  it('행위마다 달린 조건 번호를 조건 문장으로 풀어 붙인다', () => {
    const [region] = parseRegulations(doc).items
    expect(region).toMatchObject({
      ucode: 'UQA430',
      uname: '자연녹지지역',
      refLawName: '국토계획법 시행령 제31조',
    })
    expect(region.acts[0]).toEqual({
      actName: '건축',
      regulation: '가능',
      conditions: [
        '4층 이하의 건축물에 한한다.',
        '농업ㆍ임업ㆍ축산업ㆍ수산업용에 한한다.',
      ],
      landUses: [
        {
          name: '창고',
          refLaws: ['건축법 시행령'],
          definition: '물품저장시설',
        },
      ],
    })
  })

  it('조건·토지이용정보가 없는 행위는 빈 배열이다', () => {
    const [region] = parseRegulations(doc).items
    expect(region.acts[1]).toMatchObject({
      regulation: '불가능',
      conditions: [],
      landUses: [],
    })
  })

  it('번호에 맞는 조건 문장이 없으면 번호를 남겨 조건이 사라지지 않게 한다', () => {
    const result = parseRegulations(
      xml(
        `<response><ActReg><UCODE>A</UCODE><actRegList><ACT_NM>건축</ACT_NM><REG_NM>가능</REG_NM><QNODE_CONDS><item>99999</item></QNODE_CONDS></actRegList></ActReg></response>`,
      ),
    )
    expect(result.items[0].acts[0].conditions).toEqual(['(조건 번호 99999)'])
  })
})

describe('regulationsParams', () => {
  const base = {areaCd: '26290', ucodeList: ['UQA122', 'UOA110']}

  it('토지이용행위명으로 조회한다', () => {
    expect(regulationsParams({...base, landUseNm: '단독주택'})).toEqual({
      areaCd: '26290',
      ucodeList: 'UQA122,UOA110',
      landUseNm: '단독주택',
    })
  })

  it('토지이용행위코드가 있으면 코드로 조회하고 행위명은 보내지 않는다', () => {
    expect(
      regulationsParams({
        ...base,
        landUseNm: '단독주택',
        lunCds: ['02035', '1'],
      }),
    ).toEqual({
      areaCd: '26290',
      ucodeList: 'UQA122,UOA110',
      lunCds: '02035,1',
    })
  })
})

describe('noticesParams', () => {
  const base = {areaCd: '26290', startDt: '20240101', endDt: '20241231'}

  it('쪽 번호를 pageNo로 보낸다', () => {
    expect(noticesParams({...base, pageNo: 2})).toEqual({...base, pageNo: '2'})
  })

  it('쪽 번호가 없으면 1쪽을 조회한다', () => {
    expect(noticesParams(base)).toEqual({...base, pageNo: '1'})
  })
})

describe('parseNotices', () => {
  it('고시 제목·기관·일자·링크를 읽는다', () => {
    const doc =
      xml(`<response><totalSize>470</totalSize><totalPage>47</totalPage><listSize>10</listSize><pageNo>1</pageNo>
      <ArMap><TITLE>지형도면 고시 [고시 2022.09.01]</TITLE><AUTHOR>무안군</AUTHOR><PUB_DATE>2022-11-04 08:38</PUB_DATE><NTC_DATE>2022-09-01</NTC_DATE><LINK>https://eum.go.kr/web/gs/gv/gvGosiDet.jsp?seq=539065</LINK><SUMMARY>택지개발사업에 대하여...</SUMMARY></ArMap>
    </response>`)
    expect(parseNotices(doc)).toEqual({
      totalCount: 470,
      pageNo: 1,
      totalPages: 47,
      items: [
        {
          title: '지형도면 고시 [고시 2022.09.01]',
          agency: '무안군',
          noticeDate: '2022-09-01',
          registeredAt: '2022-11-04 08:38',
          link: 'https://eum.go.kr/web/gs/gv/gvGosiDet.jsp?seq=539065',
          summary: '택지개발사업에 대하여...',
        },
      ],
    })
  })
})

describe('devPermitsParams', () => {
  const base = {areaCd: '41630', prmisnDe: '20250429'}

  it('쪽 번호를 pageNo로 보내고, 없으면 1쪽을 조회한다', () => {
    expect(devPermitsParams({...base, pageNo: 2})).toEqual({
      ...base,
      pageNo: '2',
    })
    expect(devPermitsParams(base)).toEqual({...base, pageNo: '1'})
  })
})

describe('parseDevPermits', () => {
  it('JSON 응답의 이름을 다듬어 같은 목록 형태로 돌려준다', () => {
    const doc = {
      siteCode: '41630',
      pageNo: 1,
      totalPage: 1,
      cnt: 21,
      list: [
        {
          no: 1,
          devlopActionPurps: '농막설치',
          lcNm: '경기도 양주시 외미로 188-3',
          reprsntDevlopActionSeCd: '10000',
          seCd: '10000',
          spcfcCdNm: '임시',
          reprsntDevlopActionSeCdNm: ' 공작물설치',
          reqstDe: '20220621',
          ar: 130,
          pnu: '4163033021100010000',
          spfcCdNm: '임시',
          locgovManageCd: '41630',
          locgovManageNm: '양주시',
          prmisnDe: '20220621',
          seCdNm: ' 공작물설치',
          lndcgrNm: '임시',
        },
      ],
    }
    const result = parseDevPermits(toEumDocument(doc))
    expect(result).toMatchObject({totalCount: 21, pageNo: 1, totalPages: 1})
    expect(result.items[0]).toMatchObject({
      no: 1,
      pnu: '4163033021100010000',
      areaM2: 130,
      actName: '공작물설치',
      mainActName: '공작물설치',
      purpose: '농막설치',
      permittedDate: '20220621',
    })
  })
})

describe('오류 응답', () => {
  it('ERROR_CODE가 있으면 토지이음이 보낸 사유와 코드를 담아 던진다', () => {
    const doc = xml(
      '<response><ERROR_CODE>ERR-002</ERROR_CODE><ERROR_MSG>접근 권한 오류</ERROR_MSG></response>',
    )
    expect(() => parseZones(doc)).toThrow(EumResultError)
    expect(() => parseZones(doc)).toThrow('접근 권한 오류 (ERR-002)')
  })

  it('JSON 응답의 ERROR_CODE도 같은 오류로 던진다', () => {
    const doc = {ERROR_CODE: 'ERR-004', ERROR_MSG: '호출 오류'}
    expect(() => parseDevPermits(doc)).toThrow('호출 오류 (ERR-004)')
  })

  it('XML이 아니거나 response가 없으면 응답 형식 오류다', () => {
    expect(() => parseZones(xml('<html><body>점검 중</body></html>'))).toThrow(
      EumResponseError,
    )
    expect(() => parseZones(xml('점검 중'))).toThrow(EumResponseError)
  })
})
