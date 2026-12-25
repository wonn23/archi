import type {LandCharacteristic} from '@archi/types'
import {renderToStaticMarkup} from 'react-dom/server'
import {createElement} from 'react'
import LandCharacteristicPanel from '@/land/components/LandCharacteristicPanel'
import {characteristicItems} from '@/land/landFormat'
import {describe, expect, it} from 'vitest'

const characteristic: LandCharacteristic = {
  pnu: '4715010500102980003',
  ladSn: '4898',
  ldCode: '4715010500',
  ldCodeNm: '경상북도 김천시 평화동',
  regstrSeCode: '1',
  regstrSeCodeNm: '일반',
  mnnmSlno: '298-3',
  stdrYear: '2026',
  stdrMt: '01',
  lndcgrCode: '08',
  lndcgrCodeNm: '대',
  lndpclAr: '5859.6',
  prposArea1: '16',
  prposArea1Nm: '준주거지역',
  prposArea2: '14',
  prposArea2Nm: '제2종일반주거지역',
  ladUseSittn: '160',
  ladUseSittnNm: '주거기타',
  tpgrphHgCode: '02',
  tpgrphHgCodeNm: '평지',
  tpgrphFrmCode: '01',
  tpgrphFrmCodeNm: '정방형',
  roadSideCode: '09',
  roadSideCodeNm: '세로각지(가)',
  pblntfPclnd: '468700',
  lastUpdtDt: '2026-11-13',
}

const valuesOf = (data: LandCharacteristic): Record<string, string> => {
  return Object.fromEntries(
    characteristicItems(data).map(({label, value}) => [label, value]),
  )
}

describe('characteristicItems', () => {
  it('토지 식별 정보는 원자료 화면에서만 숨기고 Excel에 쓰는 항목에는 남긴다', () => {
    const html = renderToStaticMarkup(
      createElement(LandCharacteristicPanel, {data: characteristic}),
    )
    const items = valuesOf(characteristic)
    for (const label of ['PNU', '토지일련번호', '법정동', '지번']) {
      expect(items[label]).toBeTruthy()
      expect(html).not.toContain(label)
      expect(html).not.toContain(items[label])
    }
    expect(html).toContain('대장구분')
    expect(html).toContain('5,859.6㎡')
    expect(html).toContain('공시지가')
  })

  it.each([
    ['준주거지역', '제2종일반주거지역', '준주거지역 · 제2종일반주거지역'],
    ['준주거지역', '지정되지않음', '준주거지역'],
    ['', '제2종일반주거지역', '제2종일반주거지역'],
    ['준주거지역', ' 준주거지역 ', '준주거지역'],
    ['지정되지 않음', '', '-'],
  ])(
    '토지특성 표에서 두 용도지역(%s, %s)을 한 항목으로 표시한다',
    (first, second, expected) => {
      const data = {
        ...characteristic,
        prposArea1Nm: first,
        prposArea2Nm: second,
      }
      const html = renderToStaticMarkup(
        createElement(LandCharacteristicPanel, {data}),
      )
      const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
      expect(text.match(/용도지역/g)).toHaveLength(1)
      expect(text).toContain(`용도지역 ${expected} 토지이용상황`)
    },
  )

  it('코드가 함께 오는 항목은 코드 없이 이름만 적고 PNU는 그대로 둔다', () => {
    expect(valuesOf(characteristic)).toMatchObject({
      PNU: '4715010500102980003',
      법정동: '경상북도 김천시 평화동',
      대장구분: '일반',
      지목: '대',
      용도지역1: '준주거지역',
      용도지역2: '제2종일반주거지역',
      토지이용상황: '주거기타',
      지형높이: '평지',
      지형형상: '정방형',
    })
  })

  it('이름에 들어 있는 괄호는 지우지 않는다', () => {
    expect(valuesOf(characteristic).도로접면).toBe('세로각지(가)')
  })

  it('이름이 비어 있으면 코드 대신 -를 적는다', () => {
    expect(valuesOf({...characteristic, prposArea2Nm: ''}).용도지역2).toBe('-')
  })
})
