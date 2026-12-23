import {describe, expect, it} from 'vitest'
import {toComparableText, toContentHash} from './content-hash'

describe('toContentHash', () => {
  it('개정 표시와 띄어쓰기만 다르면 같은 값이다', () => {
    const hash = toContentHash('4. 제2종일반주거지역 : 60퍼센트 이하')
    for (const text of [
      '4. 제2종일반주거지역: 60 퍼센트 이하',
      '4. 제2종일반주거지역 : 60퍼센트 이하 <개정 2022.8.18.>',
      '4. 제2종일반주거지역 : 60퍼센트 이하\n\n[전문개정 2012.4.10]',
      '4. 제2종일반주거지역 : 60퍼센트 이하 〈개정 2014ㆍ1ㆍ2〉',
      '4. 제2종일반주거지역 : 60퍼센트 이하 〔제목개정 2014. 11. 21〕',
      '4. 제2종일반주거지역 : 60퍼센트 이하 <개정 2013.4.10>, <단서신설2014.12.31>',
    ]) {
      expect(toContentHash(text)).toBe(hash)
    }
  })

  it('수치가 다르면 다른 값이다', () => {
    expect(toContentHash('4. 제2종일반주거지역 : 60퍼센트 이하')).not.toBe(
      toContentHash('4. 제2종일반주거지역 : 50퍼센트 이하'),
    )
  })

  it('연도가 없는 꺾쇠·대괄호와 그림 태그는 남긴다', () => {
    expect(toComparableText('「건축법」 [별표 3] <표>')).toBe(
      '「건축법」[별표3]<표>',
    )
    expect(toComparableText('산식 <img id="2012"></img>')).toBe(
      '산식<imgid="2012"></img>',
    )
  })
})
