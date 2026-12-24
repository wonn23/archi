import {describe, expect, it} from 'vitest'
import {
  LawNotFoundError,
  LawResponseError,
  LawResultError,
} from '@/common/errors/law.error'
import {toOrdinanceDocument} from '@/legal/law-open-api/utils/ordinance-document'

// 2026-12-23 법제처 ordin 본문 조회 XML(강남구 주차장 조례)을 줄인 것
const XML = `<?xml version="1.0" encoding="UTF-8"?><LawService>
<자치법규기본정보><자치법규일련번호>2152155</자치법규일련번호><공포일자>20260716</공포일자><공포번호>2126</공포번호><자치법규명><![CDATA[서울특별시 강남구 주차장 설치 및 관리 조례]]></자치법규명><시행일자>20260716</시행일자><지자체기관명>서울특별시 강남구</지자체기관명><제개정정보>일부개정</제개정정보></자치법규기본정보>
<조문><조 조문번호='000000'><조문번호>000000</조문번호><조문여부>N</조문여부><조제목></조제목><조내용><![CDATA[제1장 총    칙]]></조내용></조>
<조 조문번호='001102'><조문번호>001102</조문번호><조문여부>Y</조문여부><조제목><![CDATA[정의]]></조제목><조내용><![CDATA[제11조의2(정의) 뜻은 다음과 같다. <개정 2024.11.8.>
1. "구획"이란 다음을 말한다.
가. 「주차장법」에 따른 구획
]]></조내용></조></조문>
<부칙><부칙공포일자>20260716</부칙공포일자><부칙내용><![CDATA[부칙 <1996.7.2> 이 조례는 공포한 날부터 시행한다.
부칙 <2026.7.10.>
제1조(시행일) 이 조례는 공포한 날부터 시행한다.]]></부칙내용></부칙>
<별표><별표단위 별표키="22138561"><별표번호>0001</별표번호><별표가지번호>00</별표가지번호><별표구분>서식</별표구분><별표제목><![CDATA[[별표 1] 주차요금표]]></별표제목><별표첨부파일구분><![CDATA[hwp]]></별표첨부파일구분><별표첨부파일명><![CDATA[http://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=167139625]]></별표첨부파일명><별표내용></별표내용></별표단위></별표>
</LawService>`

describe('toOrdinanceDocument', () => {
  const document = toOrdinanceDocument(XML)

  it('기본정보와 법제처 원문 주소를 담는다', () => {
    expect(document).toMatchObject({
      title: '서울특별시 강남구 주차장 설치 및 관리 조례',
      organization: '서울특별시 강남구',
      effectiveDate: '2026-07-16',
      sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2152155',
    })
  })

  it('6자리 조문번호를 읽고 줄바꿈으로 호·목을 나눈다', () => {
    const [chapter, article] = document.articles
    expect(chapter).toMatchObject({number: null, title: '제1장 총    칙'})
    expect(article).toMatchObject({number: '제11조의2', title: '정의'})
    expect(article.blocks.map(({depth, text}) => [depth, text])).toEqual([
      [0, '뜻은 다음과 같다. <개정 2024.11.8.>'],
      [1, '1. "구획"이란 다음을 말한다.'],
      [2, '가. 「주차장법」에 따른 구획'],
    ])
  })

  it('파일로만 오는 별표는 내용 없이 https 파일 주소만 담는다', () => {
    expect(document.annexes).toEqual([
      {
        key: '0',
        title: '[별표 1] 주차요금표',
        effectiveDate: null,
        blocks: [],
        files: [
          {
            format: 'HWP',
            url: 'https://www.law.go.kr/flDownload.do?gubun=ELIS&flSeq=167139625',
          },
        ],
      },
    ])
  })

  it('한 글로 이어 온 부칙을 나눠 최근 것부터 담는다', () => {
    expect(document.supplements.map(({title}) => title)).toEqual([
      '부칙 <2026.7.10.>',
      '부칙 <1996.7.2>',
    ])
  })

  it('훈령·고시처럼 별표단위가 별표 밖에 하나만 와도 별표로 담는다', () => {
    const {annexes} = toOrdinanceDocument(
      XML.replace('<별표><별표단위', '<별표단위').replace(
        '</별표단위></별표>',
        '</별표단위>',
      ),
    )
    expect(annexes.map(({title}) => title)).toEqual(['[별표 1] 주차요금표'])
  })

  it('번호가 맞지 않으면 찾지 못했다고 던진다', () => {
    expect(() =>
      toOrdinanceDocument('<Law>일치하는 자치법규가 없습니다.</Law>'),
    ).toThrow(LawNotFoundError)
  })

  it('인증 실패면 법제처 메시지를 담아 던진다', () => {
    expect(() =>
      toOrdinanceDocument(
        '<Response><result>검증 실패</result><msg>IP 등록</msg></Response>',
      ),
    ).toThrow(new LawResultError('검증 실패 IP 등록'))
  })

  it('모르는 형식이면 응답 형식 오류다', () => {
    expect(() => toOrdinanceDocument({})).toThrow(LawResponseError)
    expect(() => toOrdinanceDocument('<html></html>')).toThrow(LawResponseError)
  })
})
