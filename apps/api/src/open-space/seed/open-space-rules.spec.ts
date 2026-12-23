import {uniq} from 'lodash'
import {describe, expect, it} from 'vitest'
import {isKnownUse} from '@/common/utils/building-uses'
import {
  reviewOpenSpace,
  type OpenSpaceInput,
} from '@/open-space/utils/review-open-space'
import type {OpenSpaceRatio} from '@/open-space/utils/rules'
import {OPEN_SPACE_RULE_SEEDS} from './open-space-rules'

const RULES = OPEN_SPACE_RULE_SEEDS.map((rule) => ({
  ...rule,
  verificationStatus: '원문대조' as const,
}))

const percents = (ratio: OpenSpaceRatio): string[] => {
  switch (ratio.kind) {
    case '단일':
      return [ratio.percent]
    case '면적구간':
      return ratio.bands.map(({percent}) => percent)
    case '용도별':
      return ratio.items.map(({percent}) => percent)
  }
}

const headline = (
  address: string,
  buildingUse: string,
  grossFloorArea: string,
  siteArea: string,
) => {
  const input: OpenSpaceInput = {
    address,
    zones: [{name: '일반상업지역', areaSqm: null}],
    unknownZones: [],
    inDistrictPlanArea: false,
    buildingUse,
    grossFloorArea,
    siteArea: {sqm: siteArea, from: '입력'},
    referenceDate: '2026-12-24',
  }
  return reviewOpenSpace(input, RULES).headline
}

describe('공개공지 시드', () => {
  it('지자체·시행일·조가 겹치지 않는다', () => {
    const keys = OPEN_SPACE_RULE_SEEDS.map(
      ({jurisdiction, effectiveFrom, itemKey}) =>
        [jurisdiction, effectiveFrom, itemKey].join(),
    )
    expect(uniq(keys)).toHaveLength(keys.length)
  })

  it('법률·시행령은 비율을 비우고 조례는 모두 비율을 둔다', () => {
    for (const {authorityLevel, ratio} of OPEN_SPACE_RULE_SEEDS) {
      expect(ratio === null).toBe(authorityLevel !== '조례')
    }
  })

  it.each(OPEN_SPACE_RULE_SEEDS)(
    '$jurisdiction $itemKey의 용도 이름은 분류에 있고 비율과 완화 원문은 조문에 있다',
    ({targets, ratio, relaxation, sourceText}) => {
      const uses = [
        ...targets.flatMap((target) => [
          ...target.uses,
          ...target.excludedUses,
        ]),
        ...(ratio?.kind === '용도별' ? ratio.items.map(({use}) => use) : []),
      ]
      expect(uses.filter((use) => !isKnownUse(use))).toEqual([])
      for (const percent of ratio ? percents(ratio) : []) {
        expect(sourceText).toMatch(
          new RegExp(`100분의 ${percent}(?!\\d)|(?<!\\d)${percent}퍼센트`),
        )
      }
      if (relaxation) expect(sourceText).toContain(relaxation.text)
    },
  )

  it.each([
    ['경상북도 김천시 평화동', '공공업무시설', '10000', '5859.6', '292.98㎡'],
    ['서울특별시 종로구 청운동', '업무시설', '10000', '2000', '200㎡'],
    ['경기도 수원시 장안구 파장동', '업무시설', '20000', '3000', '210㎡'],
    ['부산광역시 중구 중앙동', '업무시설', '20000', '1000', '100㎡'],
    ['강원특별자치도 강릉시 교동', '장례식장', '5000', '1000', '50㎡'],
    ['경상남도 거제시 고현동', '관광 휴게시설', '10000', '1000', '80㎡'],
    ['경기도 가평군 가평읍', '판매시설', '6000', '1000', '80㎡'],
    ['경기도 가평군 가평읍', '의료시설', '6000', '1000', '50㎡'],
  ])('%s %s 연면적 %s㎡, 대지 %s㎡는 %s 이상이다', (...args) => {
    const [address, use, gross, siteArea, expected] = args
    expect(headline(address, use, gross, siteArea)).toBe(`${expected} 이상`)
  })
})
