import {describe, expect, it} from 'vitest'
import type {LandRegister} from '@archi/types'
import {
  coverageMissing,
  editedSiteArea,
  farFloorArea,
  farMissing,
  northSunlightMissing,
  openSpaceMissing,
  parkingMissing,
  registerArea,
  toNorthSunlightQuery,
  toOpenSpaceQuery,
  toParkingQuery,
  toRegulationLimitsQuery,
} from './designValues'

const PNU = '1138010500101980003'

describe('대지면적', () => {
  it('토지대장 면적을 숫자로 읽고, 없거나 0이면 null로 본다', () => {
    const register = (lndpclAr: string) => ({lndpclAr}) as LandRegister
    expect(registerArea(register('5859.6'))).toBe(5859.6)
    expect(registerArea(register('0'))).toBeNull()
    expect(registerArea(register(''))).toBeNull()
    expect(registerArea()).toBeNull()
  })

  it('고친 면적만 법정 한도 조회에 넘기고, 토지대장 면적 그대로거나 비었으면 넘기지 않는다', () => {
    const query = (siteArea?: number | null) =>
      toRegulationLimitsQuery(PNU, {
        landUseNm: '',
        siteArea: editedSiteArea(siteArea, 5859.6),
      })
    expect(query(500.5)).toEqual({pnu: PNU, siteArea: '500.5'})
    expect(query(5859.6)).toEqual({pnu: PNU})
    expect(query(null)).toEqual({pnu: PNU})
    expect(toRegulationLimitsQuery(null, {landUseNm: ''})).toBeNull()
  })
})

describe('건폐율·용적률 면적', () => {
  it('연면적에서 지하층과 용적률 산정 제외 지상 면적을 뺀다', () => {
    expect(
      farFloorArea({
        landUseNm: '',
        grossFloorArea: 1000.3,
        basementFloors: 1,
        basementFloorArea: 200.1,
        farExcludedGroundArea: 100,
      }),
    ).toBe(700.2)
    expect(farFloorArea({landUseNm: '', grossFloorArea: 1000})).toBe(1000)
  })

  it('지하 층수가 있는데 지하층 면적이 없으면 용적률을 계산하지 않는다', () => {
    const values = {landUseNm: '', grossFloorArea: 1000, basementFloors: 1}
    expect(farMissing(values)).toEqual(['연면적 중 지하층 면적'])
    expect(farFloorArea(values)).toBeNull()
  })

  it('빠진 입력과 연면적보다 큰 제외 면적을 알려 준다', () => {
    expect(coverageMissing({landUseNm: ''})).toEqual(['건축면적'])
    expect(farMissing({landUseNm: ''})).toEqual(['연면적'])
    const over = {
      landUseNm: '',
      grossFloorArea: 100,
      farExcludedGroundArea: 100,
    }
    expect(farMissing(over)).toEqual([
      '연면적보다 작은 지하층·용적률 산정 제외 면적',
    ])
    expect(farFloorArea(over)).toBeNull()
  })
})

describe('toParkingQuery', () => {
  it('연면적에서 주차장 면적을 뺀 시설면적으로 조회한다', () => {
    const values = {landUseNm: '제1종 근린생활시설', grossFloorArea: 1000}
    expect(toParkingQuery(PNU, values)).toEqual({
      pnu: PNU,
      buildingUse: '제1종 근린생활시설',
      facilityAreaSqm: '1000',
    })
    expect(
      toParkingQuery(PNU, {
        ...values,
        grossFloorArea: 1000.3,
        parkingFloorArea: 200.1,
      })?.facilityAreaSqm,
    ).toBe('800.2')
  })

  it('빠진 입력을 알려 주고 조회하지 않는다', () => {
    expect(parkingMissing({landUseNm: ''})).toEqual(['용도', '연면적'])
    expect(toParkingQuery(PNU, {landUseNm: '아파트'})).toBeNull()
    const over = {
      landUseNm: '아파트',
      grossFloorArea: 100,
      parkingFloorArea: 100,
    }
    expect(parkingMissing(over)).toEqual(['연면적보다 작은 주차장 면적'])
    expect(toParkingQuery(PNU, over)).toBeNull()
  })
})

describe('toOpenSpaceQuery', () => {
  it('연면적에서 주차장 면적을 빼지 않고 조회한다', () => {
    expect(
      toOpenSpaceQuery(PNU, {
        landUseNm: '업무시설',
        grossFloorArea: 5500,
        parkingFloorArea: 1000,
        groundFloors: 5,
        siteArea: 5859.6,
      }),
    ).toEqual({
      pnu: PNU,
      buildingUse: '업무시설',
      grossFloorArea: '5500',
      groundFloors: '5',
      siteArea: '5859.6',
    })
  })

  it('대지면적은 없어도 조회하고, 용도나 연면적이 없으면 조회하지 않는다', () => {
    const values = {landUseNm: '업무시설', grossFloorArea: 5000}
    expect(toOpenSpaceQuery(PNU, values)).not.toHaveProperty('siteArea')
    expect(openSpaceMissing({landUseNm: ''})).toEqual(['용도', '연면적'])
    expect(toOpenSpaceQuery(PNU, {landUseNm: '업무시설'})).toBeNull()
  })
})

describe('toNorthSunlightQuery', () => {
  it('높이와 거리(0m 포함)가 있으면 지상 층수·용도와 함께 조회한다', () => {
    expect(
      toNorthSunlightQuery(PNU, {
        landUseNm: '아파트',
        groundFloors: 5,
        buildingHeight: 16.5,
        northBoundaryDistance: 0,
      }),
    ).toEqual({
      pnu: PNU,
      buildingHeightM: '16.5',
      northBoundaryDistanceM: '0',
      floors: '5',
      buildingUse: '아파트',
    })
  })

  it('공동주택은 아파트인지 모르므로 용도를 넘기지 않는다', () => {
    expect(
      toNorthSunlightQuery(PNU, {
        landUseNm: '공동주택',
        buildingHeight: 10,
        northBoundaryDistance: 3,
      }),
    ).not.toHaveProperty('buildingUse')
  })

  it('높이나 거리가 없으면 조회하지 않는다', () => {
    const values = {landUseNm: '', buildingHeight: 10}
    expect(northSunlightMissing(values)).toEqual(['정북 경계까지 거리'])
    expect(toNorthSunlightQuery(PNU, values)).toBeNull()
  })
})
