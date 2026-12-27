import type {LegalReviewRequest} from '@archi/types'

// 용도 분류와 면적·층수 판단을 분리한다. 부분 명칭으로 예외를 확정하지 않는다.
export const stairUse = (input: LegalReviewRequest) => {
  const {
    floorUse,
    floorNumber,
    firstThreeUses,
    useAreaM2,
    useLivingM2,
    unitsOnFloor,
    livingAreaM2,
    basement,
    buildingFloors,
  } = input
  // 입력은 저장용으로 유지하고, 한 쌍의 괄호가 있는 세부 명칭만 분류에 사용한다.
  const raw = (floorUse ?? '').normalize('NFKC').replace(/\s/g, '')
  const name = raw
    .replace(/^([^()]+)\(([^()]+)\)$/, '$1$2')
    .replace(/동[·ㆍ]식물원/g, '동식물원')
  const second = /^(제?2종근(린생활시설|생))(중)?(공연장|종교집회장)$/.test(
    name,
  )
  const culture =
    /^문화(및)?집회시설(중)?(공연장|집회장|관람장|전시장|동식물원)$/.test(name)
  const excluded = culture && /전시장|동식물원/.test(name)
  const group1 =
    second ||
    /^(종교시설|장례시설|위락시설(중)?주점영업)$/.test(name) ||
    (culture && !excluded && /(공연장|집회장|관람장)$/.test(name))
  const game =
    /^(제?2종근(린생활시설|생)(중)?)?인터넷컴퓨터게임시설제공업소$/.test(name)
  const group2 =
    /^(판매시설|숙박시설|유스호스텔|수련시설(중)?유스호스텔|단독주택(중)?다중주택|단독주택(중)?다가구주택|다중주택|다가구주택|제?2종근린생활시설(중)?(학원|독서실)|교육연구시설(중)?학원|운수시설(중)?여객용시설|노유자시설(중)?(아동관련시설|노인복지시설)|의료시설(중)?병원|정신과의원입원실있음)$/.test(
      name,
    )
  const apartment = /^(공동주택((중)?아파트)?|아파트)$/.test(name)
  const office = /^(업무시설(중)?)?오피스텔$/.test(name)
  const listed = group1 || group2 || game || apartment || office
  const factoryUse = name === '공장'
  const special =
    /^(공연장|집회장|관람장|전시장)$/.test(name) ||
    ((culture || second) && /(공연장|집회장|관람장|전시장)$/.test(name))
  // 공연장 단독 표기는 지하 제외 검토가 가능해도 제2항의 시설 세분은 여전히 필요하다.
  const classified = listed || excluded || factoryUse || name === '업무시설'
  const uncertain = !classified && name !== '기타'
  const distanceUseKnown = classified || special
  const floorConflict =
    (floorNumber != null && basement != null && floorNumber < 0 !== basement) ||
    (floorNumber != null &&
      buildingFloors != null &&
      floorNumber > buildingFloors)
  const areaConflict =
    useLivingM2 != null &&
    ((livingAreaM2 != null && useLivingM2 > livingAreaM2) ||
      (useAreaM2 != null && useLivingM2 > useAreaM2))
  const classificationConflict =
    (listed && firstThreeUses === false) ||
    (excluded && firstThreeUses === true)
  const n = floorNumber ?? 0
  const supported = [
    group1 && useAreaM2 != null && useAreaM2 >= (second ? 300 : 200),
    (group2 || (game && useAreaM2 != null && useAreaM2 >= 300)) &&
      n >= 3 &&
      useLivingM2 != null &&
      useLivingM2 >= 200,
    (office || (apartment && unitsOnFloor != null && unitsOnFloor > 4)) &&
      useLivingM2 != null &&
      useLivingM2 >= 300,
    !listed &&
      (!name || !uncertain) &&
      firstThreeUses === false &&
      n >= 3 &&
      livingAreaM2 != null &&
      livingAreaM2 >= 400,
    basement === true && livingAreaM2 != null && livingAreaM2 >= 200,
  ]
  const contrary = [
    excluded || (group1 && useAreaM2 != null && !supported[0]),
    (floorNumber != null && n < 3) ||
      (useLivingM2 != null && useLivingM2 < 200) ||
      (game && useAreaM2 != null && useAreaM2 < 300),
    (apartment && unitsOnFloor != null && unitsOnFloor <= 4) ||
      (useLivingM2 != null && useLivingM2 < 300),
    listed ||
      firstThreeUses === true ||
      (floorNumber != null && n < 3) ||
      (livingAreaM2 != null && livingAreaM2 < 400),
    basement === false || (livingAreaM2 != null && livingAreaM2 < 200),
  ]
  return {
    factoryUse,
    office,
    special,
    distanceUseKnown,
    second,
    apartment,
    floorConflict,
    areaConflict,
    classificationConflict,
    uncertain,
    excluded,
    listed,
    supported,
    contrary,
  }
}
