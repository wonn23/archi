import type {LandUsePlan} from '@archi/types'
import {NotFound} from 'fejl'
import {Not, type Repository} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {toRuleDetail} from '@/legal/rules/utils/rule-detail.fixture'
import type {VworldService} from '@/vworld/vworld.service'
import type {ParkingRequirementRule} from './entities/parking-requirement-rule.entity'
import {ParkingRequirementsService} from './parking-requirements.service'
import {PARKING_REQUIREMENT_RULE_SEEDS} from './seed/parking-requirement-rules'

const QUERY = {
  pnu: '4715010500102980003',
  buildingUse: '공공업무시설',
  facilityAreaSqm: '1000',
  referenceDate: '2026-12-23',
}

const setup = (
  plans: Array<Partial<LandUsePlan>>,
  register: unknown = null,
) => {
  const missing = vi.fn(async () => {
    throw new NotFound('없음')
  })
  const vworld = {
    getLandUsePlans: vi.fn(async () => plans),
    getLandCharacteristics: missing,
    getLandRegister: register ? vi.fn(async () => register) : missing,
  }
  const find = vi.fn(
    async (options: {where: {rule: {jurisdiction: {value: string[]}}}}) =>
      PARKING_REQUIREMENT_RULE_SEEDS.filter(({jurisdiction}) =>
        options.where.rule.jurisdiction.value.includes(jurisdiction),
      ).map((seed, id) =>
        toRuleDetail({...seed, id, verificationStatus: '원문대조'}),
      ),
  )
  return new ParkingRequirementsService(
    vworld as unknown as VworldService,
    {find} as unknown as Repository<ParkingRequirementRule>,
  )
}

describe('ParkingRequirementsService', () => {
  it('김천 평화동 298-3의 1000㎡ 공공업무시설은 7대다', async () => {
    const service = setup([
      {
        cnflcAt: '1',
        prposAreaDstrcCodeNm: '도시지역',
        prposAreaDstrcCode: 'UQA001',
        ldCodeNm: '경상북도 김천시 평화동',
      },
    ])
    expect(await service.getParkingRequirement(QUERY)).toMatchObject({
      status: '확정',
      minSpaces: 7,
      jurisdiction: '경상북도 김천시',
      address: '경상북도 김천시 평화동',
    })
  })

  it('토지이용계획·토지특성이 없으면 토지대장의 법정동으로 관할을 고른다', async () => {
    const service = setup([], {
      ldCodeNm: '경상북도 김천시 평화동',
      lndpclAr: '1',
    })
    expect(await service.getParkingRequirement(QUERY)).toMatchObject({
      status: '확인필요', // 용도지역을 모른다
      minSpaces: 7,
      jurisdiction: '경상북도 김천시',
    })
  })

  it('토지이용계획·토지특성·토지대장이 모두 없으면 없는 필지로 보고 NotFound를 던진다', async () => {
    const service = setup([])
    await expect(service.getParkingRequirement(QUERY)).rejects.toMatchObject({
      statusCode: 404,
      message: '필지를 찾을 수 없습니다. PNU를 확인해 주세요',
    })
  })

  it('규칙 목록은 폐기된 것을 빼고 화면에 쓰는 값만 돌려준다', async () => {
    const find = vi.fn(async () => [
      toRuleDetail({
        ...PARKING_REQUIREMENT_RULE_SEEDS[0]!,
        id: 1,
        verificationStatus: '원문대조',
      }),
    ])
    const service = new ParkingRequirementsService(
      {} as VworldService,
      {find} as unknown as Repository<ParkingRequirementRule>,
    )
    const {rules, uncollected} = await service.getParkingRequirementRules()
    expect(find).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {rule: {verificationStatus: Not('폐기')}},
      }),
    )
    expect(rules[0]).toMatchObject({id: '1', jurisdiction: '전국'})
    expect(rules[0]).not.toHaveProperty('formula')
    expect(uncollected.map(({jurisdiction}) => jurisdiction)).toEqual([
      '경상북도 문경시',
      '충청남도 부여군',
    ])
  })
})
