import {describe, expect, it} from 'vitest'
import {parseXml} from './utils/data-go'
import {landUseLawsUrl, parseLandUseLaws} from './utils/land-use-laws'

const LAW_71 = `<item><UCODE>UQA122</UCODE><UNAME>제2종일반주거지역</UNAME>
<LAW_CONTENTS>제71조(용도지역안에서의 건축제한) </LAW_CONTENTS><LAW_LEVEL>1</LAW_LEVEL>
<LAW_FULL_CD>00000000009419000710000000000000</LAW_FULL_CD></item>`
const LAW_83 = `<item><UCODE>UQA122</UCODE><UNAME>제2종일반주거지역</UNAME>
<LAW_CONTENTS>제83조(용도지역ㆍ용도지구 및 용도구역안에서의 건축제한의 예외 등) </LAW_CONTENTS><LAW_LEVEL>1</LAW_LEVEL>
<LAW_FULL_CD>00000000009419000830000000000000</LAW_FULL_CD></item>`

const doc = (items: string) =>
  parseXml(
    `<response><header><resultCode>0</resultCode><resultMsg>OK</resultMsg></header><body><items>${items}</items><totalCount>9</totalCount></body></response>`,
  )

describe('landUseLawsUrl', () => {
  it('지역지구코드를 쉼표로 이어 보낸다', () => {
    const url = new URL(landUseLawsUrl({areaCd: '26290', ucodeList: ['UQA122', 'UOA110']}, 'KEY'))
    expect(url.origin + url.pathname).toBe('https://apis.data.go.kr/1613000/LuLawInfoService/DTluLawInfo')
    expect(Object.fromEntries(url.searchParams)).toEqual({
      serviceKey: 'KEY',
      areaCd: '26290',
      ucodeList: 'UQA122,UOA110',
    })
  })
})

describe('parseLandUseLaws', () => {
  it('항목을 camelCase로 바꾸고 앞뒤 공백을 지운다', () => {
    expect(parseLandUseLaws(doc(LAW_71))).toEqual([
      {
        ucode: 'UQA122',
        uname: '제2종일반주거지역',
        lawContents: '제71조(용도지역안에서의 건축제한)',
        lawLevel: '1',
        lawFullCd: '00000000009419000710000000000000',
      },
    ])
  })

  it('완전히 같은 조문이 여러 번 오면 하나로 줄인다', () => {
    const laws = parseLandUseLaws(doc(LAW_83 + LAW_71 + LAW_83 + LAW_83))
    expect(laws.map((law) => law.lawContents.slice(0, 4))).toEqual(['제83조', '제71조'])
  })

  it('조문이 없으면 빈 배열을 돌려준다', () => {
    expect(parseLandUseLaws(doc(''))).toEqual([])
  })
})
