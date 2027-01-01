import {classifyUse} from '@/common/utils/building-uses'
import {uniq} from 'lodash'
import {describe, expect, it} from 'vitest'
import {useCodeName} from './use-classes'
import {findUseName, USE_NAMES} from './use-names'

// 별표 1에서 분류가 갈리는 면적과 그 바로 아래
const AREAS = [29, 30, 149, 150, 299, 300, 499, 500, 999, 1000, 2999, 3000]

/** 그 면적일 때의 호 이름. 코드 '4.라'는 제4호다 */
const classNamesOf = (name: string, area: number): (string | null)[] =>
  (findUseName(name) ?? [])
    .filter(({below = Infinity, from = 0}) => area < below && area >= from)
    .flatMap(({codes}) => codes.map((code) => useCodeName(code.split('.')[0]!)))

describe('USE_NAMES', () => {
  it.each(Object.keys(USE_NAMES))(
    '%s의 분류가 주차·공지·공개공지 검토에 쓰는 분류와 같다',
    (name) => {
      for (const area of AREAS) {
        const classified = classifyUse(name, String(area))?.at(-1)
        const expected = classified ? [classified] : []
        const classNames = uniq(classNamesOf(name, area))
        expect(classNames, `${name} ${area}㎡`).toEqual(expected)
      }
    },
  )

  it('서점은 1천㎡부터 제2종 근린생활시설이다', () => {
    const [below, from] = ['999.99', '1000'].map((area) =>
      classifyUse('서점', area),
    )
    expect(below).toEqual(['서점', '제1종 근린생활시설'])
    expect(from).toEqual(['서점', '제2종 근린생활시설'])
  })
})
