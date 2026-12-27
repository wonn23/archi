import type {LandUsePlan, ParcelZonings} from '@archi/types'
import {Logger} from '@nestjs/common'
import {NotFound} from 'fejl'
import type {Repository} from 'typeorm'
import {describe, expect, it, vi} from 'vitest'
import {VworldConnectionError} from '@/common/errors/vworld.error'
import type {ProvisionRevisionService} from '@/legal/document/provision-revision.service'
import {toRuleDetail} from '@/legal/rules/utils/rule-detail.fixture'
import type {VworldService} from '@/vworld/vworld.service'
import type {BuildingOrdinanceClause} from './entities/building-ordinance-clause.entity'
import type {RegulationLimitRule} from './entities/regulation-limit-rule.entity'
import {RegulationLimitsService} from './regulation-limits.service'

const PNU = '4715010500102980003'

// DB에서 DECIMAL은 "60.000" 같은 문자열로 온다.
const DB_RULES = [
  {
    id: '1',
    provisionId: '11',
    metric: '건폐율',
    zoningDistrict: '제2종일반주거지역',
    authorityLevel: '시행령',
    jurisdiction: '전국',
    maxPercent: '60.000',
    minPercent: null,
    effectiveFrom: '2026-12-03',
    effectiveTo: null,
    verificationStatus: '원문대조',
    sourceArticle: '제84조제1항제4호',
  },
  {
    id: '2',
    provisionId: '12',
    metric: '건폐율',
    zoningDistrict: '제2종일반주거지역',
    authorityLevel: '조례',
    jurisdiction: '경상북도 김천시',
    maxPercent: '60.000',
    minPercent: null,
    effectiveFrom: '2026-02-26',
    effectiveTo: null,
    verificationStatus: '원문대조',
    sourceArticle: '제59조제4호',
  },
]

const SQUARE = {
  type: 'Polygon' as const,
  coordinates: [
    [
      [0, 0],
      [40, 0],
      [40, 25],
      [0, 25],
      [0, 0],
    ] as Array<[number, number]>,
  ],
}

const setup = (
  register: () => Promise<unknown>,
  characteristic: () => Promise<unknown> = async () => {
    throw new NotFound('토지특성 정보를 찾을 수 없습니다')
  },
) => {
  const vworld = {
    getLandUsePlans: vi.fn(
      async () =>
        [
          {
            cnflcAt: '1',
            prposAreaDstrcCode: 'UQA122',
            prposAreaDstrcCodeNm: '제2종일반주거지역',
            ldCodeNm: '경상북도 김천시 평화동',
          },
        ] as LandUsePlan[],
    ),
    getLandRegister: vi.fn(register),
    getLandCharacteristics: vi.fn(characteristic),
    // 필지 전체가 제2종일반주거지역 하나인 도형(EPSG:5179 m)
    getParcelZonings: vi.fn(async (): Promise<ParcelZonings> => ({
      parcel: {
        pnu: PNU,
        jibun: '298-3 대',
        addr: '',
        jiga: '',
        geometry: SQUARE,
      },
      zonings: [
        {
          layer: '도시지역',
          uname: '제2종일반주거지역',
          sidoName: '경상북도',
          siggName: '김천시',
          dyear: '2009',
          dnum: '0361',
          geometry: SQUARE,
        },
      ],
    })),
  }
  const repository = {find: vi.fn(async () => DB_RULES.map(toRuleDetail))}
  const revisions = {
    getRevisions: vi.fn(
      async () =>
        new Map(
          DB_RULES.map((rule) => [
            rule.provisionId,
            {
              result: '변경없음',
              effectiveFrom: rule.effectiveFrom,
              changes: [],
            },
          ]),
        ),
    ),
    getAbolitions: vi.fn(async () => new Map()),
  }
  const service = new RegulationLimitsService(
    vworld as unknown as VworldService,
    revisions as unknown as ProvisionRevisionService,
    repository as unknown as Repository<RegulationLimitRule>,
    {
      find: vi.fn(async () => []),
    } as unknown as Repository<BuildingOrdinanceClause>,
  )
  return {service, vworld, repository, revisions}
}

describe('RegulationLimitsService', () => {
  it('브이월드 대지 정보와 DB 규칙으로 한도를 산출하고, DECIMAL 문자열을 정리한다', async () => {
    const {service, repository} = setup(async () => ({lndpclAr: '1000'}))
    const result = await service.getRegulationLimits({
      pnu: PNU,
      referenceDate: '2026-12-17',
    })

    expect(result.metrics[0]).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
      maxAreaSqm: '600',
    })
    expect(result.metrics[0]!.zones[0]!.basis.map((b) => b.maxPercent)).toEqual(
      ['60', '60'],
    )
    // 용적률 규칙은 주지 않았으므로 검토필요다.
    expect(result.metrics[1]!.status).toBe('NEEDS_REVIEW')
    const where = (
      repository.find.mock.calls[0] as unknown as [
        {where: {rule: {jurisdiction: {value: string[]}}}},
      ]
    )[0].where
    // 시행령(전국)과 주소 앞부분마다의 조례 관할 후보로 찾는다.
    expect(where.rule.jurisdiction.value).toEqual([
      '전국',
      '경상북도',
      '경상북도 김천시',
      '경상북도 김천시 평화동',
    ])
  })

  it('토지대장이 없으면 면적 상한만 비우고 한도(%)는 산출한다', async () => {
    const {service} = setup(async () => {
      throw new NotFound('토지임야 정보를 찾을 수 없습니다')
    })
    const result = await service.getRegulationLimits({
      pnu: PNU,
      referenceDate: '2026-12-17',
    })
    expect(result.siteAreaSqm).toBeNull()
    expect(result.metrics[0]).toMatchObject({
      limitPercent: '60',
      maxAreaSqm: null,
    })
  })

  it('입력한 대지면적이 있으면 토지대장 면적 대신 그 면적으로 상한을 계산한다', async () => {
    const {service} = setup(async () => ({lndpclAr: '1000'}))
    const entered = await service.getRegulationLimits({
      pnu: PNU,
      siteArea: '500.5',
    })
    expect(entered).toMatchObject({
      siteAreaSqm: '500.5',
      siteAreaSource: '입력',
    })
    expect(entered.metrics[0]).toMatchObject({
      limitPercent: '60',
      maxAreaSqm: '300.3',
    })
    const registered = await service.getRegulationLimits({pnu: PNU})
    expect(registered).toMatchObject({
      siteAreaSqm: '1000',
      siteAreaSource: '토지대장',
    })
  })

  it('토지대장 조회의 연결 오류는 그대로 던진다', async () => {
    const {service} = setup(async () => {
      throw new VworldConnectionError()
    })
    await expect(
      service.getRegulationLimits({pnu: PNU}),
    ).rejects.toBeInstanceOf(VworldConnectionError)
  })

  it('토지이용계획에 세분 용도지역이 없으면 토지특성의 용도지역명을 쓴다', async () => {
    const {service, vworld} = setup(
      async () => ({lndpclAr: '1000'}),
      async () => ({prposArea1Nm: '제2종일반주거지역', prposArea2Nm: ''}),
    )
    vworld.getLandUsePlans.mockResolvedValue([
      {
        cnflcAt: '1',
        prposAreaDstrcCode: 'UQA001',
        prposAreaDstrcCodeNm: '도시지역',
        ldCodeNm: '경상북도 김천시 평화동',
      },
    ] as LandUsePlan[])
    const result = await service.getRegulationLimits({
      pnu: PNU,
      referenceDate: '2026-12-17',
    })
    expect(result.metrics[0]).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
    })
  })

  it('용도지역 도형 조회에 실패해도 한도를 산출하고, 실패를 공통 안내로 적는다', async () => {
    const {service, vworld} = setup(async () => ({lndpclAr: '1000'}))
    vworld.getParcelZonings.mockRejectedValue(
      new VworldConnectionError('https://example.test?key=SECRET'),
    )
    const warn = vi.spyOn(Logger.prototype, 'warn').mockReturnValue()
    const result = await service.getRegulationLimits({
      pnu: PNU,
      referenceDate: '2026-12-17',
    })
    expect(result.metrics[0]).toMatchObject({
      status: 'CONFIRMED',
      limitPercent: '60',
    })
    expect(result.mixedZoning).toBeNull()
    expect(result.siteNotes).toContain(
      '필지·용도지역 도형을 가져오지 못해 용도지역별 면적을 계산하지 못했습니다(VworldConnectionError).',
    )
    // 오류 이름만 로그에 남기고, 키가 들어 있을 수 있는 메시지는 남기지 않는다.
    expect(warn.mock.calls).toEqual([
      ['용도지역별 면적을 계산하지 못했습니다(VworldConnectionError)'],
    ])
    warn.mockRestore()
  })

  it('용도지역 도형이 하나면 mixedZoning은 null이다', async () => {
    const {service, vworld} = setup(async () => ({lndpclAr: '1000'}))
    const result = await service.getRegulationLimits({
      pnu: PNU,
      referenceDate: '2026-12-17',
    })
    expect(vworld.getParcelZonings).toHaveBeenCalledWith({pnu: PNU})
    expect(result.mixedZoning).toBeNull()
    expect(result.siteReasons).toEqual([])
  })

  it('기준일이 없으면 오늘(한국 시간)을 쓴다', async () => {
    const {service} = setup(async () => ({lndpclAr: '1000'}))
    const result = await service.getRegulationLimits({pnu: PNU})
    expect(result.referenceDate).toMatch(/^\d{4}-\d{2}-\d{2}$/)
  })
})

it('기준일에 개정 확인 결과가 없으면 비교하지 않는다', async () => {
  const {service, revisions} = setup(async () => ({lndpclAr: '1000'}))
  revisions.getRevisions.mockResolvedValueOnce(new Map())
  const result = await service.getRegulationLimits({
    pnu: PNU,
    referenceDate: '2026-12-26',
    buildingArea: '0',
  })
  expect(result.metrics[0]).toMatchObject({
    limitPercent: null,
    comparison: {status: '확인필요', planAreaSqm: '0'},
  })
})

it('전체 연면적은 자동 대입하지 않고 산정용 면적에서 재공제하지 않는다', async () => {
  const {service} = setup(async () => ({lndpclAr: '1000'}))
  const input = {pnu: PNU, referenceDate: '2026-12-26', grossFloorArea: '2500'}
  const grossOnly = await service.getRegulationLimits(input)
  expect(grossOnly.metrics[1]?.comparison?.planAreaSqm).toBeNull()
  const explicit = await service.getRegulationLimits({
    ...input,
    floorAreaForFar: '2000',
  })
  expect(explicit.metrics[1]?.comparison).toMatchObject({
    planAreaSqm: '2000',
    planPercent: '200',
  })
})
