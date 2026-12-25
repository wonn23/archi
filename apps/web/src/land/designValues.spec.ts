import {describe, expect, it} from 'vitest'
import type {LandRegister} from '@archi/types'
import {
  editedSiteArea,
  northSunlightMissing,
  openSpaceMissing,
  parkingMissing,
  registerArea,
  toBuildingUseQuery,
  toNorthSunlightQuery,
  setbackMissing,
  toOpenSpaceQuery,
  toSetbackQuery,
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

describe('toBuildingUseQuery', () => {
  it('용도만 있어도 조회하고, 면적은 주차장을 뺀 값을 넘긴다', () => {
    expect(toBuildingUseQuery(PNU, {landUseNm: '의원'})).toEqual({
      pnu: PNU,
      buildingUse: '의원',
    })
    expect(
      toBuildingUseQuery(PNU, {
        landUseNm: '의원',
        grossFloorArea: 1200,
        parkingFloorArea: 300,
        groundFloors: 4,
      }),
    ).toEqual({
      pnu: PNU,
      buildingUse: '의원',
      floorArea: '900',
      groundFloors: '4',
    })
    expect(toBuildingUseQuery(PNU, {landUseNm: ''})).toBeNull()
    expect(toBuildingUseQuery(null, {landUseNm: '의원'})).toBeNull()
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

describe('toSetbackQuery', () => {
  it('연면적과 지상 층수를 넘기고, 결과에 쓰지 않는 대지면적은 넘기지 않는다', () => {
    expect(
      toSetbackQuery(PNU, {
        landUseNm: '판매시설',
        grossFloorArea: 1500,
        parkingFloorArea: 300,
        groundFloors: 3,
        siteArea: 5859.6,
      }),
    ).toEqual({
      pnu: PNU,
      buildingUse: '판매시설',
      grossFloorArea: '1500',
      groundFloors: '3',
    })
  })

  it('층수는 없어도 조회하고, 용도나 연면적이 없으면 조회하지 않는다', () => {
    const values = {landUseNm: '판매시설', grossFloorArea: 1500}
    expect(toSetbackQuery(PNU, values)).not.toHaveProperty('groundFloors')
    expect(setbackMissing({landUseNm: ''})).toEqual(['용도', '연면적'])
    expect(toSetbackQuery(PNU, {landUseNm: '판매시설'})).toBeNull()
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
