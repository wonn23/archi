import type {LandUsePlan} from '@archi/types'
import {describe, expect, it} from 'vitest'
import {isInIndustrialComplex} from './land-use-plans'

const plan = (prposAreaDstrcCodeNm: string, cnflcAt = '1') =>
  ({prposAreaDstrcCodeNm, cnflcAt}) as LandUsePlan

describe('isInIndustrialComplex', () => {
  it.each([
    ['일반산업단지', true],
    ['농공단지', true],
    ['준산업단지', false],
    ['일반공업지역', false],
  ])('%s → %s', (name, expected) => {
    expect(isInIndustrialComplex([plan(name)])).toBe(expected)
  })

  it('맞닿기만 한 산업단지는 뺀다', () => {
    expect(isInIndustrialComplex([plan('일반산업단지', '3')])).toBe(false)
  })
})
