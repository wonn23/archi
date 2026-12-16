import type {LandUseLaw, LandUseRegulation} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {sortLandUseLaws} from './utils/zoning-order'

const law = (ucode: string, uname: string, lawFullCd = '1'): LandUseLaw => ({
  ucode,
  uname,
  lawFullCd,
  lawContents: '',
  lawLevel: '1',
})

const ref = (ucode: string, ucodeRefLawNm?: string, ucodeRefLawCd = ''): LandUseRegulation => ({
  ucode,
  uname: '',
  ucodeRefLawCd,
  ucodeRefLawNm,
  acts: [],
})

describe('sortLandUseLaws', () => {
  it('국토계획법 지역지구, 다른 법률(법률명 가나다순), 토지거래허가구역 순으로 놓는다', () => {
    const laws = [
      law('T', '토지거래허가구역'),
      law('SU', '과밀억제권역'),
      law('MIN', '공공지원민간임대주택 공급촉진지구'),
      law('GUN', '대공방어협조구역'),
      law('EDU', '상대보호구역'),
      law('COW', '가축사육제한구역'),
      law('NONE', '근거없는구역'),
      law('ROAD', '일반도로'),
      law('DU', '지구단위계획구역'),
      law('JU', '준주거지역'),
      law('CITY', '도시지역'),
    ]
    const regulations = [
      ref('T', '부동산 거래신고 등에 관한 법률'),
      ref('SU', '수도권정비계획법'),
      ref('MIN', '민간임대주택에 관한 특별법'),
      ref('GUN', '군사기지 및 군사시설 보호법'),
      ref('EDU', '교육환경 보호에 관한 법률'),
      ref('COW', '가축분뇨의 관리 및 이용에 관한 법률'),
      ref('ROAD', '국토의 계획 및 이용에 관한 법률 시행령', '00000000009419000830001000000000'),
    ]
    expect(sortLandUseLaws(laws, regulations).map((item) => item.uname)).toEqual([
      '도시지역',
      '준주거지역',
      '지구단위계획구역',
      '일반도로',
      '가축사육제한구역',
      '상대보호구역',
      '대공방어협조구역',
      '공공지원민간임대주택 공급촉진지구',
      '과밀억제권역',
      '근거없는구역',
      '토지거래허가구역',
    ])
  })

  it('같은 지역지구 안에서는 법령 코드순으로 놓는다', () => {
    const codes = [
      '11380000000001000020000000000000', // 조례
      '00000000010416100010000000000000', // 시행령 별표
      '00000000010417000050000000000000', // 시행규칙
      '00000000010416000060000000000000', // 시행령
      '00000000010384000080000000000000', // 법률
    ]
    const laws = codes.map((code) => law('COW', '가축사육제한구역', code))
    expect(sortLandUseLaws(laws, []).map((item) => item.lawFullCd)).toEqual([...codes].sort())
  })

  it('한 지역지구에 법률이 둘이면 법률별로 묶어 법, 시행령, 시행규칙 순으로 놓는다', () => {
    const codes = [
      '00000000000266000070000000000000', // 수도권정비계획법
      '00000000004002000100000000000000', // 같은 법 시행령
      '00000000001463000200000000000000', // 산업집적법
      '00000000002351000260000000000000', // 같은 법 시행령
      '00000000006335000070000000000000', // 같은 법 시행규칙
    ]
    const laws = [...codes].sort().map((code) => law('UBA100', '과밀억제권역', code))
    expect(sortLandUseLaws(laws, []).map((item) => item.lawFullCd)).toEqual(codes)
  })
})
