/** 브이월드 토지이용계획·토지특성·토지대장 응답을 법정 한도 산출 입력으로 바꾼다. */
import type {LandCharacteristic, LandRegister, LandUsePlan} from '@archi/types'
import {uniq} from 'lodash'
import {toZoningDistrict, type ZoningDistrict} from './zoning-districts'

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
  plans?: LandUsePlan[]
  siteNotes?: string[]
  uncertainArea?: boolean
  landscapeOverlap?: boolean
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
  /** 두 지표 모두 자료 확인이 필요한 사유 */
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
  const siteNotes: string[] = []
  const has = (pattern: RegExp) =>
    onSite.some(({prposAreaDstrcCodeNm}) => pattern.test(prposAreaDstrcCodeNm))
  if (
    onSite.some(
      ({cnflcAt, prposAreaDstrcCodeNm}) =>
        cnflcAt === '2' && /지구|구역/.test(prposAreaDstrcCodeNm),
    )
  )
    siteNotes.push(
      '일부 저촉된 지구·구역은 토지이용계획확인서와 지형도면에서 편입 범위를 확인하세요.',
    )
  if (has(/고도지구/))
    siteNotes.push(
      '고도지구 경계를 건축물이 넘는지 배치도에서 확인하세요. 걸치면 건축물과 대지 전부에 적용합니다(법 제84조제1항 단서).',
    )
  if (has(/방화지구/))
    siteNotes.push(
      '배치도에서 방화지구 경계를 넘는지, 방화벽 구획이 있는지 확인하세요(법 제84조제2항, 건축법 제50조제2항).',
    )
  if (has(/지구단위계획구역/))
    siteReasons.push(
      '지구단위계획구역입니다. 계획 수립 여부 및 최종 변경고시의 결정조서·시행지침에서 해당 획지의 기준을 확인하세요(법 제52조·제54조).',
    )
  if (has(/개발제한구역/))
    siteReasons.push(
      '개발제한구역법 제12조의 허용 행위와 허가 조건을 확인하세요.',
    )
  if (has(/시가화조정구역/))
    siteReasons.push('시가화조정구역의 행위 제한을 확인하세요(법 제81조).')
  if (has(/도시자연공원구역/))
    siteReasons.push(
      '도시자연공원구역의 지정 고시와 구역 내 허용 행위 및 별도 기준을 확인하세요.',
    )
  const landscapeOverlap =
    zoningDistricts.some((zone) => zone.endsWith('녹지지역')) && has(/경관지구/)
  if (landscapeOverlap)
    siteReasons.push(
      '녹지와 경관지구의 중첩 경계를 확인하세요. 법제처 해석 18-0606은 법 제84조제3항의 녹지 면적 산정에 한하며 대지면적에서 차감하지 않습니다.',
    )
  if (
    zoningDistricts.length === 1 &&
    onSite.some(
      ({cnflcAt, prposAreaDstrcCodeNm}) =>
        cnflcAt === '2' && toZoningDistrict(prposAreaDstrcCodeNm),
    )
  )
    siteReasons.push(
      '세분 용도지역이 일부 저촉됩니다. 나머지 부분의 용도지역을 결정도에서 확인하세요.',
    )
  const facilities = uniq(
    onSite
      .filter(
        ({prposAreaDstrcCode, prposAreaDstrcCodeNm}) =>
          URBAN_FACILITY_CODE.test(prposAreaDstrcCode) ||
          /도시[·ㆍ]?군?계획시설|^도로$|^(소|중|대|광)로[1-3]류/.test(
            prposAreaDstrcCodeNm,
          ),
      )
      .map((plan) => plan.prposAreaDstrcCodeNm),
  )
  if (facilities.length > 0) {
    siteReasons.push(
      `도시·군계획시설(${facilities.join(', ')}) 부지입니다. 시설 결정도와 면적산출표에서 편입·공제 면적 및 법 제47조제7항 예외와 제64조 제한을 확인하세요.`,
    )
  }

  const buildingLine = has(/^건축선$|건축법.*제46조.*건축선|건축선.*도로.*공제/)
  if (buildingLine)
    siteReasons.push(
      '건축선과 도로 사이 공제 범위를 배치도와 면적산출표에서 확인하세요.',
    )
  const area = register?.lndpclAr?.trim() ?? ''
  return {
    pnu,
    plans,
    siteNotes,
    landscapeOverlap,
    uncertainArea: facilities.length > 0 || buildingLine,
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
