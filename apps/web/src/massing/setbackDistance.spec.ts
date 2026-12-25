import type {SetbackBoundaryDistance} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {computeMassing} from './dials'
import type {Side} from './parcel'
import {initialDials, toDesignValues} from './planDesign'
import {NO_CHOICE, resolveDistance, sideDistance} from './setbackDistance'

const distance = (
  ...cases: SetbackBoundaryDistance['cases']
): SetbackBoundaryDistance => ({
  boundary: '건축선',
  applicability: '직접판단',
  cases,
})

describe('띄울 거리', () => {
  const split = distance(
    {label: '설치함', meters: '0.5', text: '0.5m 이상'},
    {label: '설치하지 않음', meters: '1.5', text: '1.5m 이상'},
  )

  it('갈리면 가장 큰 거리로 시작하고 고른 경우로 바꾼다', () => {
    expect(resolveDistance(split, NO_CHOICE).meters).toBe(1.5)
    expect(resolveDistance(split, {label: '설치함', meters: null}).meters).toBe(
      0.5,
    )
  })

  it('모르는 거리는 0m로 보지 않고 입력받는다', () => {
    for (const unknown of [
      undefined,
      distance(),
      distance({label: null, meters: null, text: null}),
    ]) {
      expect(resolveDistance(unknown, NO_CHOICE)).toMatchObject({
        meters: null,
        needsInput: true,
      })
      expect(resolveDistance(unknown, {label: null, meters: 2}).meters).toBe(2)
    }
  })

  it('도로 쪽 변을 고르기 전에는 큰 거리를, 고른 뒤에는 변마다 맞는 거리를 쓴다', () => {
    const side = (id: number) => ({id}) as Side
    expect(sideDistance(side(0), new Set(), 1, 2)).toBe(2)
    expect(sideDistance(side(0), new Set([0]), 3, 2)).toBe(3)
    expect(sideDistance(side(1), new Set([0]), 3, 2)).toBe(2)
  })
})

describe('건축계획과 주고받기', () => {
  const site = {
    siteArea: 1000,
    limits: {coverage: 60, far: 250, floors: null, height: null},
  }

  it('건축계획의 값으로 시작하고, 반영하면 같은 값이 돌아온다', () => {
    const plan = {
      landUseNm: '판매시설',
      buildingArea: 500,
      floorAreaForFar: 1700,
      groundFloors: 4,
      basementFloors: 1,
      parkingFloorArea: 300,
    }
    const dials = initialDials(plan, site)
    expect(dials).toMatchObject({
      wantedCoverage: 50,
      floors: 4,
      upperRatio: 80,
      undergroundParking: 300,
      groundParking: null,
    })
    expect(
      toDesignValues(computeMassing(dials, site), dials, {
        siteArea: 1000,
        buildingUse: '판매시설',
      }),
    ).toEqual({
      landUseNm: '판매시설',
      siteArea: 1000,
      buildingArea: 500,
      floorAreaForFar: 1700,
      grossFloorArea: 2000,
      groundFloors: 4,
      parkingFloorArea: 300,
    })
  })

  it('지하층이 없으면 주차장 면적을 지상 주차로 보고, 상한을 넘는 계획은 상한 안으로 줄인다', () => {
    const dials = initialDials(
      {landUseNm: '', buildingArea: 900, parkingFloorArea: 200},
      site,
    )
    expect(dials.groundParking).toBe(200)
    expect(computeMassing(dials, site)).toMatchObject({
      coverage: 60,
      far: 160,
    })
  })
})
