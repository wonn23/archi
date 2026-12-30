import type {LandUsePlan} from '@archi/types'
import {NotFound} from 'fejl'
import {describe, expect, it, vi} from 'vitest'
import type {CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import type {VworldService} from '@/vworld/vworld.service'
import {ParkingRequirementsService} from './parking-requirements.service'
import {splitParkingQuote} from './utils/to-parking-rule'

const QUERY = {
  pnu: '4715010500102980003',
  buildingUse: '공공업무시설',
  facilityAreaSqm: '1000',
  referenceDate: '2026-12-28',
}

const PLAN = {
  cnflcAt: '1',
  prposAreaDstrcCodeNm: '제2종일반주거지역',
  prposAreaDstrcCode: 'UQA122',
  ldCodeNm: '경상북도 김천시 평화동',
}

const toRule = (values: Partial<CurrentRule> = {}) =>
  toCurrentRule({
    path: '별표 1',
    sourceTitle: '김천시 주차장 설치 및 관리 조례',
    ...values,
    rule: {
      id: '7',
      itemKey: '제2호',
      quote: '2. 업무시설\n○ 시설면적 150㎡당 1대',
      conditions: {
        all: [{field: '용도', op: 'in', value: ['업무시설']}],
        otherwise: false,
      },
      result: {
        metric: '주차대수',
        formula: {
          kind: '면적구간',
          bands: [{overSqm: '0', baseSpaces: '0', sqmPerSpace: '150'}],
        },
        reviewConditions: [],
        managementZones: [],
      },
    },
  })

const setup = (
  options: {
    plans?: Partial<LandUsePlan>[]
    register?: unknown
    rules?: CurrentRule[]
  } = {},
) => {
  const {plans = [PLAN], register, rules = [toRule()]} = options
  const missing = async () => {
    throw new NotFound('없음')
  }
  const vworld = {
    getLandUsePlans: async () => plans,
    getLandCharacteristics: missing,
    getLandRegister: register ? async () => register : missing,
  }
  const findCurrentRules = vi.fn(async () => rules)
  const service = new ParkingRequirementsService(
    vworld as unknown as VworldService,
    {findCurrentRules} as unknown as RuleQueryService,
  )
  return {service, findCurrentRules}
}

describe('ParkingRequirementsService', () => {
  it('우선하는 미결 세부 용도가 있으면 일반 기준으로 대수를 확정하지 않는다', async () => {
    const pending = toRule({reviewStatus: '수정필요'})
    pending.rule.id = '8'
    pending.rule.conditions.all = [
      {field: '용도', op: 'in', value: ['공공업무시설']},
    ]
    const {service} = setup({rules: [toRule({reviewStatus: '확인'}), pending]})
    const result = await service.getParkingRequirement(QUERY)
    expect(result).toMatchObject({
      status: '확인필요',
      minSpaces: null,
      calculation: null,
    })
    expect(result.evidence[0]?.spaces).toBeNull()
    expect(result.reasons.join()).toContain('수정필요')
  })

  it('조례 규칙으로 최소 대수를 산출한다', async () => {
    const {service} = setup()
    expect(await service.getParkingRequirement(QUERY)).toMatchObject({
      status: '확정',
      minSpaces: 7,
      jurisdiction: '경상북도 김천시',
      usesDraftRules: false,
      evidence: [{sourceArticle: '별표 1 제2호', facilityText: '2. 업무시설'}],
    })
  })

  it('초안 규칙으로 산출했으면 알린다', async () => {
    const {service} = setup({rules: [toRule({status: '초안'})]})
    const requirement = await service.getParkingRequirement(QUERY)
    expect(requirement.usesDraftRules).toBe(true)
  })

  it('근거 별표가 바뀌었으면 대수를 확정하지 않는다', async () => {
    const {service} = setup({rules: [toRule({revision: CHANGED})]})
    const {status, reasons} = await service.getParkingRequirement(QUERY)
    expect(status).toBe('확인필요')
    expect(reasons[0]).toContain('김천시 주차장 설치 및 관리 조례 별표 1')
  })

  it('토지이용계획·토지특성이 없으면 토지대장의 법정동으로 관할을 고른다', async () => {
    const {service} = setup({
      plans: [],
      register: {ldCodeNm: '경상북도 김천시 평화동', lndpclAr: '1'},
    })
    expect(await service.getParkingRequirement(QUERY)).toMatchObject({
      status: '확인필요', // 용도지역을 모른다
      minSpaces: 7,
      jurisdiction: '경상북도 김천시',
    })
  })

  it('대지 정보가 모두 없으면 없는 필지로 보고 NotFound를 던진다', async () => {
    const {service} = setup({plans: []})
    await expect(service.getParkingRequirement(QUERY)).rejects.toMatchObject({
      statusCode: 404,
      message: '필지를 찾을 수 없습니다. PNU를 확인해 주세요',
    })
  })

  it('규칙 목록은 모든 지역의 규칙을 화면에 쓰는 값만 돌려준다', async () => {
    const {service, findCurrentRules} = setup()
    const {rules, uncollected} = await service.getParkingRequirementRules()
    expect(findCurrentRules).toHaveBeenCalledWith(
      expect.not.objectContaining({pnu: expect.anything()}),
    )
    expect(rules[0]).toMatchObject({
      id: '7',
      jurisdiction: '경상북도 김천시',
      promulgationNo: '1692',
    })
    expect(rules[0]).not.toHaveProperty('formula')
    expect(uncollected.map(({jurisdiction}) => jurisdiction)).toEqual([
      '경상북도 문경시',
      '충청남도 부여군',
    ])
  })
})

describe('splitParkingQuote', () => {
  it('첫 줄은 시설물, 나머지는 설치기준이다', () => {
    expect(splitParkingQuote('1. 위락시설\n○ 100㎡당 1대\n다만')).toEqual({
      facilityText: '1. 위락시설',
      criteriaText: '○ 100㎡당 1대\n다만',
    })
  })

  it('시설물이 여러 목이면 그 목들까지 시설물이다', () => {
    expect(
      splitParkingQuote('가. 골프장\n나. 골프연습장\n○ 1홀당 10대'),
    ).toEqual({
      facilityText: '가. 골프장\n나. 골프연습장',
      criteriaText: '○ 1홀당 10대',
    })
  })
})
