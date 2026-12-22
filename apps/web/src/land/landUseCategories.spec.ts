import {findLandUsePath, LAND_USE_CATEGORIES} from '@/land/landUseCategories'
import {describe, expect, it} from 'vitest'

describe('LAND_USE_CATEGORIES', () => {
  it('건축법 시행령 별표 1의 용도 30개를 담는다', () => {
    expect(LAND_USE_CATEGORIES).toHaveLength(30)
  })

  it('분류 이름이 겹치지 않고 한 분류 안의 세부 시설도 겹치지 않는다', () => {
    const names = LAND_USE_CATEGORIES.map(({name}) => name)
    expect(new Set(names).size).toBe(names.length)
    for (const {children = []} of LAND_USE_CATEGORIES) {
      expect(new Set(children).size).toBe(children.length)
    }
  })
})

describe('findLandUsePath', () => {
  it('분류와 세부 시설의 위치를 찾는다', () => {
    expect(findLandUsePath('종교시설')).toEqual(['종교시설'])
    expect(findLandUsePath('아파트')).toEqual(['공동주택', '아파트'])
  })

  it('여러 분류에 있는 이름은 먼저 나오는 분류를 돌려준다', () => {
    expect(findLandUsePath('휴게음식점')).toEqual([
      '제1종 근린생활시설',
      '휴게음식점',
    ])
  })

  it('목록에 없으면 null이다', () => {
    expect(findLandUsePath('복합시설')).toBeNull()
  })
})
