import {describe, expect, it} from 'vitest'
import type {OrdinanceSearchItem} from '@/legal/law-open-api/utils/ordinance'
import {
  parseTier,
  pickBuildingOrdinance,
  pickInForceVersion,
  splitItems,
  toSunlightRule,
} from './parse-sunlight-article'
import {SUNLIGHT_FIXTURES} from './parse-sunlight-article.fixtures'

// 사람이 원문과 대조한 기준 값: 10m 이하 1.5m, 10m 초과 높이의 2분의 1
const STANDARD_TIERS = [
  {
    heightFromM: null,
    heightToM: '10',
    distance: {kind: 'FIXED_M', valueM: '1.5'},
  },
  {
    heightFromM: '10',
    heightToM: null,
    distance: {kind: 'HEIGHT_RATIO', ratio: '1/2'},
  },
]

const resolved = (jurisdiction: string) => {
  const entry = toSunlightRule(jurisdiction, SUNLIGHT_FIXTURES[jurisdiction])
  expect(entry.status).toBe('RESOLVED')
  if (entry.status !== 'RESOLVED') throw new Error(JSON.stringify(entry))
  return entry.rule
}

describe('기준 4곳의 일조 조를 사람이 대조한 값대로 읽는다', () => {
  it('김천시 건축 조례 제36조제1항', () => {
    const {
      article,
      officialId,
      tiers,
      exemption,
      citesRepealedProvision,
      citedProvisions,
    } = resolved('경상북도 김천시')
    expect(officialId).toBe('2098025')
    expect(article).toBe('제36조제1항')
    expect(tiers).toEqual(STANDARD_TIERS)
    expect(exemption).toBeNull()
    expect(citedProvisions).toEqual(['법 제61조제1항', '영 제86조제1항'])
    expect(citesRepealedProvision).toBe(true)
  })

  it('가평군 건축 조례 제31조제1항(삭제된 제1호를 건너뜀)과 면제 제31조제4항', () => {
    const {article, officialId, tiers, exemption} = resolved('경기도 가평군')
    expect(officialId).toBe('2124589')
    expect(article).toBe('제31조제1항')
    expect(tiers).toEqual(STANDARD_TIERS)
    expect(exemption).toMatchObject({
      article: '제31조제4항',
      maxFloors: '2',
      maxHeightM: '8',
    })
    expect(exemption?.conditions).toHaveLength(2)
  })

  it('강릉시 건축 조례 제39조제1항과 면제 제39조제4항', () => {
    const {article, officialId, tiers, exemption} =
      resolved('강원특별자치도 강릉시')
    expect(officialId).toBe('2071113')
    expect(article).toBe('제39조제1항')
    expect(tiers).toEqual(STANDARD_TIERS)
    expect(exemption).toMatchObject({
      article: '제39조제4항',
      maxFloors: '2',
      maxHeightM: '8',
    })
    expect(exemption?.conditions).toHaveLength(3)
  })

  it('거창군 건축 조례 제41조제1항(정북방향 문구 없음, 거리 값에 이상이 없음)', () => {
    const {article, officialId, tiers, exemption, note} =
      resolved('경상남도 거창군')
    expect(officialId).toBe('2069885')
    expect(article).toBe('제41조제1항')
    expect(tiers).toEqual(STANDARD_TIERS)
    expect(exemption).toBeNull()
    expect(note).toContain('정북방향 문구가 없어')
  })
})

describe('splitItems', () => {
  it('1.5미터의 점을 호 번호로 보지 않는다', () => {
    expect(
      splitItems(
        '머리말1. 높이 10미터 이하: 1.5미터 이상2. 높이 10미터 초과: 높이의 2분의 1',
      ).items,
    ).toEqual([
      '높이 10미터 이하: 1.5미터 이상',
      '높이 10미터 초과: 높이의 2분의 1',
    ])
  })
})

describe('parseTier', () => {
  it('초과·이하가 함께 있는 구간을 읽는다', () => {
    expect(
      parseTier(
        '높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상',
      ),
    ).toEqual({
      heightFromM: '10',
      heightToM: '17',
      distance: {kind: 'FIXED_M', valueM: '5'},
    })
  })

  it("':' 대신 '부분은'으로 이어진 호와 '넘는'을 읽는다", () => {
    expect(
      parseTier(
        '높이 10미터 이하인 부분은 인접 대지 경계선으로부터 1.5미터 이상',
      ),
    ).toMatchObject({
      heightToM: '10',
      distance: {kind: 'FIXED_M', valueM: '1.5'},
    })
    expect(
      parseTier(
        '높이 10미터를 넘는 부분: 해당 건축물 각 부분의 높이 의 2분의 1',
      ),
    ).toMatchObject({
      heightFromM: '10',
      distance: {kind: 'HEIGHT_RATIO', ratio: '1/2'},
    })
  })

  it('높이 구간이 아니면 사유를 돌려준다', () => {
    expect(typeof parseTier('채광창이 있는 벽면: 2미터 이상')).toBe('string')
  })
})

describe('구간 수', () => {
  const withArticle = (조내용: string) => {
    const body = SUNLIGHT_FIXTURES['경상북도 김천시']
    return toSunlightRule('경상북도 김천시', {
      LawService: {
        ...body.LawService,
        조문: {
          조: [{조제목: '일조 등의 확보를 위한 건축물의 높이 제한', 조내용}],
        },
      },
    })
  }

  it('법 제61조 개정 구조(10m·17m 세 구간)를 읽는다', () => {
    expect(
      withArticle(
        '제36조(일조 등의 확보를 위한 건축물의 높이 제한)① 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 10미터 이하인 부분: 1.5미터 이상2. 높이 10미터 초과 17미터 이하인 부분: 5미터 이상3. 높이 17미터를 초과하는 부분: 높이의 2분의 1 이상',
      ),
    ).toMatchObject({
      status: 'RESOLVED',
      rule: {
        tiers: [
          {
            heightFromM: null,
            heightToM: '10',
            distance: {kind: 'FIXED_M', valueM: '1.5'},
          },
          {
            heightFromM: '10',
            heightToM: '17',
            distance: {kind: 'FIXED_M', valueM: '5'},
          },
          {
            heightFromM: '17',
            heightToM: null,
            distance: {kind: 'HEIGHT_RATIO', ratio: '1/2'},
          },
        ],
      },
    })
  })

  it('구간 사이에 빈틈이 있으면 미해결로 남긴다', () => {
    expect(
      withArticle(
        '제36조(일조 등의 확보를 위한 건축물의 높이 제한)① 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 9미터 이하인 부분: 1.5미터 이상2. 높이 10미터를 초과하는 부분: 높이의 2분의 1 이상',
      ),
    ).toMatchObject({
      status: 'UNRESOLVED',
      unresolved: {reason: '구간이 빈틈이나 겹침 없이 이어지지 않는다'},
    })
  })
})

describe('구간 항 고르기', () => {
  it('면제 항이 ①항이고 구간이 ②항이면 ②항을 읽고, 삭제 표시만 남은 호는 건너뛴다', () => {
    const body = SUNLIGHT_FIXTURES['경상북도 김천시']
    const article = {
      조제목: '일조 등의 확보를 위한 건축물의 높이제한',
      조내용:
        '제43조(일조 등의 확보를 위한 건축물의 높이제한)① 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에는 다음 각 호의 어느 하나에 해당하는 경우에는 적용하지 아니한다.1. 정북방향으로 도로에 접하는 대지인 경우② 영 제86조제1항에 따라 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. <삭제 2013.7.5.>2. 높이 10미터 이하인 부분 : 1.5미터 이상3. 높이 10미터를 초과하는 부분 : 높이의 2분의 1 이상',
    }
    const entry = toSunlightRule('경상북도 김천시', {
      LawService: {...body.LawService, 조문: {조: [article]}},
    })
    expect(entry).toMatchObject({
      status: 'RESOLVED',
      rule: {
        article: '제43조제2항',
        tiers: STANDARD_TIERS,
        exemption: {article: '제43조제1항', maxFloors: '2', maxHeightM: '8'},
      },
    })
  })
})

describe('pickBuildingOrdinance', () => {
  const item = (
    자치법규명: string,
    지자체기관명: string,
    자치법규일련번호 = '1',
  ) => ({자치법규명, 지자체기관명, 자치법규일련번호}) as OrdinanceSearchItem

  it('이름이 정확히 같은 조례만 고른다', () => {
    const pick = pickBuildingOrdinance('경상북도 김천시', [
      item('김천시 건축물관리 조례', '경상북도 김천시'),
      item('김천시 건축 기본 조례', '경상북도 김천시'),
      item('김천시 건축조례', '경상북도 김천시', '9'),
    ])
    expect(pick).toMatchObject({ok: true, item: {자치법규일련번호: '9'}})
  })

  it('같은 이름의 다른 시·도 조례를 고르지 않는다', () => {
    const pick = pickBuildingOrdinance('경상남도 고성군', [
      item('고성군 건축 조례', '강원특별자치도 고성군', '1'),
      item('고성군 건축 조례', '경상남도 고성군', '2'),
    ])
    expect(pick).toMatchObject({ok: true, item: {자치법규일련번호: '2'}})
  })

  it('없으면 사유를 돌려준다', () => {
    expect(pickBuildingOrdinance('경상북도 김천시', [])).toMatchObject({
      ok: false,
    })
  })
})

describe('pickInForceVersion', () => {
  const version = (시행일자: string, 지자체기관명 = '경상북도 영덕군') =>
    ({
      자치법규명: '영덕군 건축 조례',
      지자체기관명,
      시행일자,
      자치법규일련번호: 시행일자,
    }) as OrdinanceSearchItem

  it('아직 시행하지 않은 버전이면 기준일에 시행 중인 최신 버전을 고른다', () => {
    const next = version('20270101')
    const history = [
      next,
      version('20231229'),
      version('20250407'),
      version('20260101', '다른 지자체'),
    ]
    expect(pickInForceVersion(next, history, '20261223').시행일자).toBe(
      '20250407',
    )
    expect(pickInForceVersion(next, history, '20270101').시행일자).toBe(
      '20270101',
    )
  })

  it('시행 중인 버전을 찾지 못하면 받은 버전을 그대로 쓴다', () => {
    const next = version('20270101')
    expect(pickInForceVersion(next, [next], '20261223')).toBe(next)
  })
})
