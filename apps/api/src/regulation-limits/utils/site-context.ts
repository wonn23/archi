/** 브이월드 토지이용계획·토지특성·토지대장 응답을 법정 한도 산출 입력으로 바꾼다. */
import type {LandCharacteristic, LandRegister, LandUsePlan} from '@archi/types'
import {uniq} from 'lodash'
import {toZoningDistrict, type ZoningDistrict} from './zoning-districts'

/** 대지에 걸린 계획 중 용도지역 한도를 바꾸거나 따로 정할 수 있는 것. 해당하면 검토필요로 둔다. */
const LIMIT_AFFECTING_PLANS: Array<{pattern: RegExp; reason: string}> = [
  {
    pattern: /지구단위계획구역/,
    reason:
      '지구단위계획구역입니다. 지구단위계획에서 정한 건폐율·용적률을 확인해야 합니다(법 제52조).',
  },
  {
    pattern: /취락지구/,
    reason:
      '취락지구입니다. 건폐율·용적률을 따로 정합니다(법 제77조제3항, 영 제84조제4항).',
  },
  {
    pattern: /개발진흥지구/,
    reason:
      '개발진흥지구입니다. 건폐율·용적률을 따로 정할 수 있습니다(법 제77조제3항, 제78조제3항).',
  },
  {
    pattern: /방화지구/,
    reason:
      '방화지구입니다. 내화구조 건축물은 건폐율을 완화할 수 있습니다(영 제84조제6항제1호).',
  },
  {
    pattern: /방재지구/,
    reason:
      '방재지구입니다. 재해예방시설을 설치하면 한도를 완화할 수 있습니다(영 제84조제6항제2호, 제85조제5항).',
  },
  {
    pattern: /수산자원보호구역/,
    reason:
      '수산자원보호구역입니다. 건폐율·용적률을 따로 정합니다(법 제77조제3항, 제78조제3항).',
  },
  {
    pattern: /개발제한구역/,
    reason:
      '개발제한구역입니다. 「개발제한구역법」의 건축 제한을 확인해야 합니다.',
  },
  {
    pattern: /시가화조정구역/,
    reason: '시가화조정구역입니다. 법 제81조의 행위 제한을 확인해야 합니다.',
  },
  {
    pattern: /자연공원|공원구역/,
    reason:
      '자연공원(공원구역)입니다. 건폐율·용적률을 따로 정합니다(법 제77조제3항).',
  },
  {
    pattern: /산업단지|농공단지/,
    reason:
      '산업단지·농공단지입니다. 건폐율·용적률을 따로 정합니다(법 제77조제3항).',
  },
]

/**
 * 도시·군계획시설 지역지구코드.
 * 실제 응답에서 공공청사(공공·문화체육시설)가 UQV200으로 왔다(김천 평화동 298-3).
 * 시설 7분류(교통·공간·유통공급·공공문화체육·방재·보건위생·환경기초)가 UQS~UQY에 차례로 대응한다고 보고 그 범위를 시설로 본다.
 * UQV 말고는 실제 응답으로 확인하지 못했다.
 */
const URBAN_FACILITY_CODE = /^UQ[S-Y]/

/**
 * 국토계획법 지역지구코드. 이 법의 "…지역"은 용도지역뿐이다.
 * 도시교통정비지역(UII100)·역사문화환경보존지역(UOC800)처럼 다른 법의 "…지역"은 용도지역이 아니다.
 */
const LAND_ACT_CODE = /^UQ/

const GROWTH_MANAGEMENT = /성장관리계획구역/

/** 세분 용도지역의 상위 구분. 세분 용도지역과 함께 오므로 따로 해석하지 않는다. */
const PARENT_ZONES = new Set([
  '도시지역',
  '주거지역',
  '전용주거지역',
  '일반주거지역',
  '상업지역',
  '공업지역',
  '녹지지역',
  '관리지역',
])

export interface SiteContext {
  pnu: string
  /** 법정동명(예: '경상북도 김천시 평화동'). 적용할 조례를 정한다. 모르면 null */
  address: string | null
  /** 대지면적(㎡, 10진 문자열). 모르면 null */
  siteAreaSqm: string | null
  /** 대지에 걸친(포함·저촉) 용도지역 */
  zoningDistricts: ZoningDistrict[]
  /** 용도지역으로 보이지만 해석하지 못한 표기 */
  unknownZones: string[]
  /** 성장관리계획구역 여부. 조례 단서 조건에 쓴다. */
  inGrowthManagementPlanArea: boolean
  /** 대지 전체의 검토필요 사유(용도지역 혼재, 지구단위계획 등) */
  siteReasons: string[]
  /** 법규 기준일 YYYY-MM-DD */
  referenceDate: string
}

const DECIMAL = /^\d+(\.\d+)?$/

/**
 * 용도지역은 토지특성의 용도지역명1·2와 토지이용계획을 합쳐 읽는다.
 * 토지이용계획에는 세분 용도지역 없이 "도시지역"만 오는 필지가 있다(김천 평화동 298-3).
 * 토지이용계획의 접합(3)은 대지 밖에서 맞닿은 계획이라 빼고, 포함(1)·저촉(2)만 대지에 걸린 것으로 본다.
 * 어느 쪽에서도 용도지역을 찾지 못하면 판단불가가 된다(조회 실패를 규제 없음으로 보지 않는다).
 */
export const toSiteContext = (
  pnu: string,
  plans: LandUsePlan[],
  characteristic: LandCharacteristic | null,
  register: LandRegister | null,
  referenceDate: string,
): SiteContext => {
  const onSite = plans.filter((plan) => plan.cnflcAt !== '3')
  const characteristicZones = [
    characteristic?.prposArea1Nm ?? '',
    characteristic?.prposArea2Nm ?? '',
  ]
  const names = uniq([
    ...characteristicZones,
    ...onSite.map((plan) => plan.prposAreaDstrcCodeNm),
  ]).filter((name) => name.trim() !== '')
  const zoningDistricts = uniq(
    names.map(toZoningDistrict).filter((zone) => zone !== null),
  )

  const siteReasons: string[] = []
  const unknownZones = uniq([
    ...characteristicZones,
    ...onSite
      .filter((plan) => LAND_ACT_CODE.test(plan.prposAreaDstrcCode))
      .map((plan) => plan.prposAreaDstrcCodeNm),
  ]).filter(
    (name) =>
      /지역$/.test(name) && !toZoningDistrict(name) && !PARENT_ZONES.has(name),
  )
  if (unknownZones.length > 0) {
    siteReasons.push(
      `해석하지 못한 용도지역 표기가 있습니다: ${unknownZones.join(', ')}`,
    )
  }
  if (zoningDistricts.length > 1) {
    siteReasons.push(
      `대지가 둘 이상의 용도지역(${zoningDistricts.join(', ')})에 걸쳐 있습니다. 법 제84조와 영 제94조에 따라 각 부분 면적과 330㎡ 기준을 확인해야 합니다.`,
    )
  }
  for (const {pattern, reason} of LIMIT_AFFECTING_PLANS) {
    if (names.some((name) => pattern.test(name))) siteReasons.push(reason)
  }
  const facilities = uniq(
    onSite
      .filter((plan) => URBAN_FACILITY_CODE.test(plan.prposAreaDstrcCode))
      .map((plan) => plan.prposAreaDstrcCodeNm),
  )
  if (facilities.length > 0) {
    siteReasons.push(
      `도시·군계획시설(${facilities.join(', ')}) 부지입니다. 시설 결정 내용과 법 제64조의 건축 제한을 확인해야 합니다.`,
    )
  }

  const area = register?.lndpclAr?.trim() ?? ''
  return {
    pnu,
    address:
      [plans[0]?.ldCodeNm, characteristic?.ldCodeNm, register?.ldCodeNm]
        .map((name) => name?.trim())
        .find((name) => !!name) ?? null,
    // 대장에 면적이 0으로 적힌 필지는 면적을 모르는 것으로 본다.
    siteAreaSqm: DECIMAL.test(area) && Number(area) > 0 ? area : null,
    zoningDistricts,
    unknownZones,
    inGrowthManagementPlanArea: names.some((name) =>
      GROWTH_MANAGEMENT.test(name),
    ),
    siteReasons,
    referenceDate,
  }
}
