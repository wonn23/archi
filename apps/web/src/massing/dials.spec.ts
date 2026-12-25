import {describe, expect, it} from 'vitest'
import {
  computeMassing,
  type DialMove,
  type Dials,
  type MassingLimits,
  type MassingSite,
  moveDial,
  screenFloors,
  settle,
} from './dials'

const DIALS: Dials = {
  wantedCoverage: 60,
  floors: 3,
  upperRatio: 100,
  floorHeight: 4,
  firstFloorHeight: null,
  undergroundParking: 0,
  groundParking: null,
  undergroundOther: null,
}

const site = (
  limits: Partial<MassingLimits> = {},
  siteArea = 1000,
): MassingSite => ({
  siteArea,
  limits: {coverage: 60, far: 250, floors: null, height: null, ...limits},
})

describe('다이얼 연동', () => {
  it('첨부 이미지의 값이 그대로 나온다', () => {
    const massing = computeMassing(
      {...DIALS, wantedCoverage: 15, floorHeight: 4.2},
      site({far: 60}),
    )
    expect(massing.coverage).toBe(15)
    expect(massing.far).toBe(45)
    expect(massing.height).toBe(12.6)
    expect(massing.max.coverage).toBe(20)
  })

  it('층수를 올리면 건폐율이 줄고, 다시 내리면 원래 값으로 돌아온다', () => {
    const at = (dials: Dials) => computeMassing(dials, site())
    const raised = moveDial(DIALS, {key: 'floors', value: 8}, site())
    expect(at(raised)).toMatchObject({
      coverage: 31.25,
      far: 250,
      isReduced: true,
    })
    const lowered = moveDial(raised, {key: 'floors', value: 3}, site())
    expect(at(lowered)).toMatchObject({coverage: 60, far: 180})
  })

  it('용적률을 움직이면 건폐율이 함께 바뀐다', () => {
    const moved = moveDial(DIALS, {key: 'far', value: 90}, site())
    expect(computeMassing(moved, site())).toMatchObject({coverage: 30, far: 90})
  })

  it('지상 주차면적은 용적률에서 빼고, 지상층 면적보다 크면 지상층 면적까지만 뺀다', () => {
    const parked = computeMassing({...DIALS, groundParking: 300}, site())
    expect(parked).toMatchObject({far: 150, farFloorArea: 1500})
    expect(parked.grossFloorArea).toBe(1800)
    const all = computeMassing({...DIALS, groundParking: 9000}, site())
    expect(all).toMatchObject({far: 0, farFloorArea: 0, deductedParking: 1800})
  })

  it('지하 면적은 용적률을 바꾸지 않고 전체 연면적에만 더한다', () => {
    const massing = computeMassing(
      {...DIALS, undergroundParking: 500, undergroundOther: 200},
      site(),
    )
    expect(massing).toMatchObject({
      far: 180,
      farFloorArea: 1800,
      grossFloorArea: 2500,
    })
  })

  it('층수와 높이 상한이 있으면 작은 쪽에서 멈춘다', () => {
    const limited = site({floors: 5, height: 14})
    const moved = moveDial(DIALS, {key: 'floors', value: 9}, limited)
    expect(moved.floors).toBe(3)
    expect(computeMassing(moved, limited).max.floorHeight).toBe(4.66)
    const taller = moveDial(moved, {key: 'floorHeight', value: 6}, limited)
    expect(computeMassing(taller, limited).height).toBeLessThanOrEqual(14)
  })

  it('1층 층고는 높이 상한이 없으면 그대로, 있으면 상한 안으로 받는다', () => {
    const move = {key: 'firstFloorHeight', value: 10} as const
    const free = moveDial(DIALS, move, site())
    expect(computeMassing(free, site()).height).toBe(18)
    const limited = site({height: 15})
    expect(moveDial(DIALS, move, limited)).toMatchObject({
      firstFloorHeight: 7,
      floors: 3,
    })
  })

  it('상한이 없는 층수 범위는 12층부터 60층까지다', () => {
    const limits = (coverage: number, far: number) =>
      screenFloors({coverage, far, floors: null, height: null})
    expect(limits(60, 250)).toBe(12)
    expect(limits(60, 800)).toBe(27)
    expect(limits(20, 1300)).toBe(60)
  })

  it('어떤 순서로 움직여도 상한을 넘지 않는다', () => {
    // 실패를 다시 만들 수 있게 씨앗을 고정한 난수를 쓴다.
    let seed = 20261226
    const random = () => {
      seed = (seed * 1103515245 + 12345) % 2147483648
      return seed / 2147483648
    }
    const between = (low: number, high: number) => low + random() * (high - low)
    const moves: Array<() => DialMove> = [
      () => ({key: 'coverage', value: between(0, 120)}),
      () => ({key: 'far', value: between(0, 1500)}),
      () => ({key: 'floors', value: Math.ceil(between(0, 70))}),
      () => ({key: 'upperRatio', value: between(10, 120)}),
      () => ({key: 'floorHeight', value: between(1, 8)}),
      () => ({
        key: 'firstFloorHeight',
        value: random() < 0.3 ? null : between(2, 12),
      }),
      () => ({
        key: 'groundParking',
        value: random() < 0.3 ? null : between(0, 5000),
      }),
      () => ({key: 'undergroundParking', value: between(0, 50000)}),
    ]
    const cases: Array<Partial<MassingLimits>> = [
      {coverage: 20, far: 60},
      {coverage: 60, far: 250},
      {coverage: 70, far: 500, height: 30},
      {coverage: 80, far: 1300, floors: 40},
      {coverage: 20, far: 50, floors: 4, height: 11},
      {coverage: 60, far: 60, height: 2.5},
    ]
    let worst = 0
    for (const limits of cases) {
      for (const siteArea of [97.3, 1000, 5859.6]) {
        const current = site(limits, siteArea)
        const {coverage, far, floors, height} = current.limits
        let dials = settle(DIALS, current)
        for (let index = 0; index < 5000; index += 1) {
          const move = moves[Math.floor(random() * moves.length)]!()
          dials = moveDial(dials, move, current)
          const result = computeMassing(dials, current)
          worst = Math.max(
            worst,
            result.coverage - coverage,
            result.far - far,
            result.far - result.max.far,
            floors === null ? 0 : dials.floors - floors,
            height === null ? 0 : result.height - height,
          )
        }
      }
    }
    expect(worst).toBeLessThan(1e-9)
  })
})
