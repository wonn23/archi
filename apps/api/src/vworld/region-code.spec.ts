import {describe, expect, it} from 'vitest'
import {findRegionCode, parseRegions} from './utils/region-code'

const sidos = [
  {name: '서울특별시', code: '11'},
  {name: '전남광주통합특별시', code: '12'},
]
const sigungus = [
  {name: '경상북도 김천시', code: '47150'},
  {name: '충청남도 천안시 동남구', code: '44131'},
  {name: '충청남도 천안시 서북구', code: '44133'},
  {name: '강원특별자치도 고성군', code: '51820'},
  {name: '경상남도 고성군', code: '48820'},
]

describe('지자체 이름으로 지역코드 찾기', () => {
  it.each([
    ['서울특별시', '11'],
    ['(구)광주광역시', '12'],
    ['경상북도 김천시', '47150'],
    ['경상남도 고성군', '48820'],
    ['충청남도 천안시', '4413'],
    ['경상북도교육청', null],
  ])('%s → %s', (name, code) => {
    expect(findRegionCode(name, sidos, sigungus)).toBe(code)
  })

  it('시도와 시군구 레이어의 다른 속성 이름을 같은 모양으로 읽는다', () => {
    const bodyOf = (properties: object) => ({
      response: {
        status: 'OK',
        result: {featureCollection: {features: [{properties}]}},
      },
    })
    expect(
      parseRegions(bodyOf({ctp_kor_nm: '서울특별시', ctprvn_cd: '11'})),
    ).toEqual([sidos[0]])
    expect(
      parseRegions(
        bodyOf({
          sig_kor_nm: '김천시',
          full_nm: '경상북도 김천시',
          sig_cd: '47150',
        }),
      ),
    ).toEqual([sigungus[0]])
  })
})
