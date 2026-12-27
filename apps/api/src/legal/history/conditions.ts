import {stairUse} from './stair-use'
import type {LegalReviewRequest, ReviewCheck} from '@archi/types'
const why = {
  무대체폐지:
    '대체 없음이라는 입력의 개정문·부칙과 시행일을 확인하세요. 단순 목록 누락으로 폐지를 추정할 수 없습니다.',
  후속미확보:
    '후속 원문을 확보하지 못했습니다. 번호 유사성으로 승계하지 않습니다.',
  구법검토:
    '신청 사건일과 부칙의 경과조치에 따른 종전 규정 적용 가능성을 확인하세요.',
  잔존근거:
    '잔존 조문만으로 요건이 충분한지 별도 검수하고 새 규칙 버전을 확인하세요.',
  이동: '번호 변경 전후 본문과 적용 시점 및 신구대조표를 확인하세요.',
  분할: '분할된 각 요건과 모든 후속 조문의 대응을 확인하세요.',
  번호재사용:
    '번호가 같아도 다른 요건일 수 있습니다. 판본별 원문과 개정 이력을 확인하세요.',
}
const label = (value?: boolean | null) =>
  value == null ? '미확인' : value ? '예' : '아니오'
const boundary = (n: number, base: number) =>
  n < base ? '미만' : n === base ? '동일' : '초과'
export const questions = (input: LegalReviewRequest) => {
  const {
    refugeFloor,
    walkingDistanceM,
    actualRoute,
    basement,
    floorNumber,
    floorUse,
    livingAreaM2,
    fireStructure,
    factoryException,
    stairCases,
    buildingFloors,
    unitsOnFloor,
    useAreaM2,
    useLivingM2,
    automaticPlant,
    automaticSuppression,
    factoryCertified,
    unmanned,
    firstThreeUses,
    fireCompartment,
    openCorridor,
    requiredWidthM,
    deadEnd,
    deadEndLengthM,
    terrainNotice,
    township,
    urban,
    centerLine,
    corner,
    secondWidthM,
    cornerAngle,
    frontageM,
    frontageException,
    finalNotice,
    lineNumber,
    lineDate,
    repealDate,
    repealSource,
    transitionChecked,
    successorKey,
    residualSource,
    eventType,
    eventDate,
    legalRoad,
    roadWidthM,
    roadBoundary,
    oppositeTerrain,
    designatedLine,
    lineNotice,
    lineDrawing,
    repeal,
  } = input
  const checks: ReviewCheck[] = []
  const add = (
    topic: ReviewCheck['topic'],
    condition: string,
    reason: string,
    question: string,
    ...sources: number[]
  ) =>
    checks.push({
      topic,
      condition,
      reason,
      question,
      status: '보류',
      refs: sources.map((n) => 'P' + n),
    })
  const stair = '직통계단'
  const distance =
    walkingDistanceM == null
      ? '거리 미확인'
      : walkingDistanceM + 'm · 일반 30m 경계 ' + boundary(walkingDistanceM, 30)
  add(
    stair,
    '피난층 ' + label(refugeFloor),
    refugeFloor
      ? '피난층 외의 층을 대상으로 한 분기 제외'
      : refugeFloor === false
        ? '피난층 외의 층 · 거리와 설치 수 별도 검토'
        : '피난층 구분 전 거리·개수 판단 유보',
    '직접 지상 출입구 또는 피난안전구역인가요?',
    106038,
    112188,
    112189,
    112190,
    112191,
  )
  const {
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
  } = stairUse(input)

  const inconsistent =
    floorConflict ||
    areaConflict ||
    classificationConflict ||
    stairCases?.some(
      (opinion, idx) =>
        (opinion === '해당' && contrary[idx]) ||
        (opinion === '비해당' && supported[idx]),
    )
  const uncertainFloor =
    floorNumber == null ||
    basement == null ||
    (apartment && buildingFloors == null)
  if (!refugeFloor) {
    add(
      stair,
      distance,
      '실제 경로 ' +
        label(actualRoute) +
        (actualRoute !== true
          ? ' · 실측 경로 확인 전 거리 기준 적용 보류'
          : '') +
        ' · 구조 단서 ' +
        label(fireStructure) +
        ' · 공장 특례 ' +
        label(factoryException),
      actualRoute !== true
        ? '거실 각 부분에서 가장 가까운 직통계단까지 실제 보행 경로를 확인했나요?'
        : fireStructure !== false || factoryException !== false
          ? '구조 재료와 제외 용도, 공동주택 층수 및 공장 특례 요건을 확인했나요?'
          : '일반 거리 기준과 가장 먼 지점의 실측 경로가 맞나요?',
      112188,
    )
    add(
      stair,
      '층별 조건',
      (floorNumber ?? '미정') +
        '층 · ' +
        (floorUse || '용도 미확인') +
        ' · 지하층 ' +
        label(basement) +
        ' · 거실 합계 ' +
        (livingAreaM2 ?? '미정') +
        '㎡',
      '층별 용도·거실 면적과 해당 용도 바닥면적, 층 구분을 각각 확인했나요?',
      112189,
    )
    const metric = (value: number | null | undefined, n: number) =>
      value == null
        ? '미확인'
        : value + ' (' + n + ' ' + boundary(value, n) + ')'
    if (floorConflict)
      add(
        stair,
        '층 정보 상충',
        '거리 단서와 설치 후보 유보',
        '지하 여부·검토층 부호·건물 층수를 정정해 주세요.',
        112188,
        112189,
      )
    if (areaConflict)
      add(
        stair,
        '면적 상충',
        '해당 용도 거실이 층 전체 거실 또는 해당 용도 바닥 합계를 초과합니다.',
        '같은 층·용도·단위를 기준으로 세 면적을 정정해 주세요.',
        112189,
        112755,
        112756,
      )
    if (classificationConflict)
      add(
        stair,
        '용도 응답 상충',
        '제1~3호 열거 용도와 수치 미달은 다릅니다. 제4호 검토 유보',
        '층별 세부 용도 및 제1~3호 용도 응답을 정정해 주세요.',
        112754,
        112755,
        112756,
        112757,
      )
    if (uncertain)
      add(
        stair,
        '열거 용도 미확인',
        '명칭만으로 세부 용도 및 제외 조건을 구분할 수 없습니다.',
        '시설 세분류·입원실·여객용·거주시설 대상 등 원문 요건을 확인해 주세요.',
        112754,
        112755,
        112756,
      )
    if (excluded)
      add(
        stair,
        '제1호 제외 용도',
        '전시장과 동·식물원 제외를 구분합니다.',
        '다른 용도와 다른 호 해당 여부를 별도로 검수하세요.',
        112754,
      )
    const known =
      !inconsistent &&
      !uncertainFloor &&
      distanceUseKnown &&
      refugeFloor === false &&
      actualRoute === true &&
      walkingDistanceM != null
    const exception =
      basement === false ||
      (basement === true &&
        (!special || (useAreaM2 != null && useAreaM2 < 300)))
    const high =
      apartment &&
      buildingFloors != null &&
      buildingFloors >= 16 &&
      floorNumber != null &&
      floorNumber >= 16
    const canRelax = known && fireStructure === true && exception
    add(
      stair,
      '구조 단서 · 건물 ' +
        (buildingFloors ?? '미정') +
        '층 / 검토 ' +
        (floorNumber ?? '미정') +
        '층',
      (basement && special && useAreaM2 != null && useAreaM2 >= 300
        ? '구조 단서 제외 요건 확인 · '
        : '') +
        '지하 특수용도 바닥합계 ㎡ ' +
        metric(useAreaM2, 300) +
        (canRelax
          ? ' · 거리 단서 후보 m ' + metric(walkingDistanceM, high ? 40 : 50)
          : ' · 구조 단서 적용 유보'),
      inconsistent
        ? '상충하는 층·면적·용도 또는 호별 응답을 정정해 주세요.'
        : !distanceUseKnown || (basement === true && special)
          ? '지하 공연장·집회장·관람장·전시장 해당 여부와 해당 용도 바닥면적 합계를 확인하고, 공동주택 여부와 제2항 제3호 요건을 검수하세요.'
          : '구조 증빙과 지하 제외 대상, 공동주택 여부 및 건물 전체 층수와 검토 층을 대조했나요?',
      112188,
    )
    const factory =
      known &&
      factoryException === true &&
      automaticPlant === true &&
      automaticSuppression === true &&
      factoryCertified === true &&
      factoryUse &&
      unmanned != null
    add(
      stair,
      '공장 단서',
      '자동화 ' +
        label(automaticPlant) +
        ' · 자동소화 ' +
        label(automaticSuppression) +
        ' · 부령 ' +
        label(factoryCertified) +
        ' · 무인화 ' +
        label(unmanned) +
        (factory
          ? ' · 거리 후보 m ' + metric(walkingDistanceM, unmanned ? 100 : 75)
          : ' · 적용 유보'),
      '자동화 설비와 부령상 시설·설비 증빙 및 무인화 범위를 대조했나요?',
      112188,
    )
    const limits = [
      metric(useAreaM2, second ? 300 : 200) + ' · 전시장 등 제외 여부 확인',
      metric(useLivingM2, 200) +
        ' · 업종 바닥 ' +
        metric(useAreaM2, 300) +
        (floorNumber == null
          ? ' · 검토 층수 미확인'
          : floorNumber < 3
            ? ' · 3층 미만 구분'
            : ' · 3층 이상 조건 검수'),
      metric(useLivingM2, 300) +
        ' · 공동주택인 경우 층당 세대 ' +
        (unitsOnFloor ?? '미정') +
        (apartment && unitsOnFloor != null && unitsOnFloor <= 4
          ? ' · 4세대 이하 제외 여부 확인'
          : office
            ? ' · 오피스텔은 세대수 조건과 분리'
            : ''),
      metric(livingAreaM2, 400) +
        ' · 1~3호 용도 ' +
        label(firstThreeUses) +
        (!floorUse && firstThreeUses === false
          ? ' · 사용자 진술 기준 후보, 세부 용도 검수 필요'
          : '') +
        (floorNumber == null
          ? ' · 검토 층수 미확인'
          : floorNumber < 3
            ? ' · 3층 미만 구분'
            : ' · 3층 이상 조건 검수'),
      metric(livingAreaM2, 200),
    ]
    const possibleCases: number[] = []
    const detail = [
      '공연장·종교집회장 등 해당 용도 바닥면적과 제외 용도',
      '입원실·용도 세분 및 해당 층 거실 면적',
      '공동주택 층당 세대수·오피스텔 및 해당 거실 면적',
      '제1~3호 용도 제외·3층 이상 및 거실 면적',
      '지하층 여부와 해당 층 전체 거실 면적',
    ]
    for (const [idx, text] of detail.entries()) {
      const opinion = stairCases?.[idx] ?? '미확인'
      const threshold = idx === 4 && basement === true && livingAreaM2 != null
      const observed = threshold
        ? ' · 200㎡ 경계 ' + boundary(livingAreaM2, 200)
        : ''
      const mismatch =
        (opinion === '해당' && contrary[idx]) ||
        (opinion === '비해당' && supported[idx])
      const conflict =
        mismatch ||
        floorConflict ||
        areaConflict ||
        (idx <= 3 && classificationConflict)
      const possible = refugeFloor === false && !conflict && supported[idx]
      if (possible) possibleCases.push(112754 + idx)
      add(
        stair,
        '제2항 제' +
          (idx + 1) +
          '호 · ' +
          opinion +
          observed +
          ' · 면적 ㎡ ' +
          limits[idx],
        conflict
          ? '입력 상충 · 층·면적·용도 사실과 호별 의견 재확인'
          : idx === 3 && listed
            ? '제1~3호 열거 용도 · 수치 미달만으로 제4호를 선택하지 않습니다.'
            : possible
              ? '복수 설치 검토 후보 · 해당 요건 증빙 필요'
              : '다른 호와 중첩·누락 가능성 확인',
        conflict
          ? '상충하는 사실과 제' + (idx + 1) + '호 의견을 정정해 주세요.'
          : text + ' 요건을 원문과 대조했나요?',
        112189,
        112754 + idx,
      )
    }
    if (possibleCases.length)
      add(
        stair,
        '중첩 검토',
        '해당 요건 확인 시 직통계단 2개소 이상 검토 · 각 호 중첩 가산 금지',
        '부령에 따른 배치·구조를 확인했나요?',
        112189,
        ...possibleCases,
      )
  }
  add(
    stair,
    '피난계단 종류 · ' +
      (floorNumber ?? '미정') +
      '층 · 방화구획 ' +
      label(fireCompartment) +
      ' · 갓복도 ' +
      label(openCorridor),
    (inconsistent
      ? '입력 상충 · 계단 종류 검토 유보'
      : uncertainFloor || !distanceUseKnown
        ? '층수·지하 여부 또는 세부 용도 미확인 · 계단 종류 검토 유보'
        : floorNumber <= -3 || floorNumber >= (apartment ? 16 : 11)
          ? '특별피난계단 대상 및 예외 검토'
          : floorNumber >= 5 || floorNumber <= -2
            ? '피난계단 설치 대상 및 예외 검토'
            : '층별 판매시설 등 별도 요건 확인') +
      ' · 직통계단의 거리·개수만으로 구조 충족을 판단할 수 없습니다.',
    inconsistent || uncertainFloor || !distanceUseKnown
      ? '전체 층수·검토층·지하 여부와 공동주택 등 세부 용도, 면적 및 상충 응답을 먼저 확인해 주세요.'
      : '층수·용도·면적·방화구획·갓복도와 피난계단 및 특별피난계단 구조기준을 따로 검토했나요?',
    111669,
    112193,
    112194,
    112195,
    112759,
    112760,
  )
  const road = '도로'
  add(
    road,
    '법상 도로 ' + label(legalRoad),
    '접도와 건축선은 별도 검토',
    legalRoad == null
      ? '보행·자동차 통행과 예정도로 신설·변경 고시 또는 지정 공고가 있나요?'
      : '제시된 도로 지위의 원문 근거를 검수하세요.',
    106315,
    106734,
    106735,
  )
  add(
    road,
    '도로 폭 ' + (roadWidthM ?? '미확인') + 'm',
    '소요 폭 ' +
      (requiredWidthM ?? '미확인') +
      'm · ' +
      (roadWidthM != null &&
      requiredWidthM != null &&
      roadWidthM < requiredWidthM
        ? '소요 폭 미달 · 반대편 및 중심선 확인 · '
        : '') +
      '폭 단독 후퇴량 산출 금지',
    roadWidthM == null
      ? '현황 측량 폭은 얼마인가요?'
      : requiredWidthM == null
        ? '소요 너비의 법적 근거는 무엇인가요?'
        : '현황과 소요 너비의 근거를 대조하세요.',
    106315,
    111597,
    106025,
  )
  add(
    road,
    '지형 지정·공고(도로 위치) ' + label(terrainNotice),
    terrainNotice == null
      ? '지형상 지정 자료 미확인'
      : terrainNotice
        ? '지형상 지정 구간과 너비 근거 검수'
        : '지형상 지정 없음 진술 · 다른 도로 근거 확인',
    terrainNotice === true
      ? '차량 통행 곤란 구간의 위치 지정 공고·구간과 현황을 대조했나요?'
      : '지형 조건에 따른 행정청의 위치 지정·공고 여부를 검수하세요.',
    111597,
    112427,
  )
  if (deadEnd !== false)
    add(
      road,
      '막다른 도로 ' +
        label(deadEnd) +
        ' · 길이 ' +
        (deadEndLengthM ?? '미정') +
        'm',
      '읍면 ' +
        label(township) +
        ' · 도시지역 ' +
        label(urban) +
        (deadEndLengthM == null
          ? ' · 길이 확인 필요'
          : deadEndLengthM < 10
            ? ' · 10m 미만 구간 확인'
            : deadEndLengthM < 35
              ? ' · 10m 이상 35m 미만 구간 확인'
              : ' · 35m 이상 읍면·도시지역 구분 필요'),
      '막다른 도로 여부와 길이 10m·35m 구간 및 지역별 표를 대조했나요?',
      112428,
    )
  add(
    road,
    '경계 ' + label(roadBoundary),
    '반대편 지형 ' +
      (oppositeTerrain ?? '미확인') +
      ' · 중심선 ' +
      label(centerLine),
    roadBoundary !== true
      ? '양쪽 도로경계 측량 자료가 있나요?'
      : !oppositeTerrain
        ? '반대편에 경사지·하천·철도 등이 있나요?'
        : oppositeTerrain === '평지'
          ? centerLine
            ? '중심선 자료를 검수하세요.'
            : '중심선 위치의 근거가 있나요?'
          : '장애 지형 상세 위치와 반대쪽 도로경계선을 확인했나요?',
    106025,
  )
  const geometryMissing = [
    roadWidthM == null ? '첫째 도로 폭' : '',
    secondWidthM == null ? '둘째 도로 폭' : '',
    cornerAngle == null ? '교차각' : '',
    requiredWidthM == null ? '소요 너비' : '',
  ].filter(Boolean)
  if (corner !== false)
    add(
      road,
      '모퉁이 ' + label(corner),
      '양쪽 폭 ' +
        (roadWidthM ?? '미정') +
        ' / ' +
        (secondWidthM ?? '미정') +
        'm · 각도 ' +
        (cornerAngle ?? '미정') +
        (roadWidthM == null || secondWidthM == null
          ? ' · 양쪽 폭 필요'
          : ' · 8m 경계 ' +
            boundary(roadWidthM, 8) +
            ' / ' +
            boundary(secondWidthM, 8)) +
        (cornerAngle == null ? ' · 각도 미확인' : ' · 교차각 표 대조'),
      geometryMissing.length
        ? '다음 자료를 확인해 주세요. ' + geometryMissing.join('·')
        : '두 도로의 8m 경계와 교차점·각도·표·현황도면을 대조해 주세요.',
      106025,
      112179,
    )
  const noticeConflict =
    (designatedLine === false &&
      (finalNotice === true || !!lineNumber || !!lineDate)) ||
    (finalNotice === false && (!!lineNumber || !!lineDate))
  const noticeMissing = [
    lineNotice !== true ? '사전 공고' : '',
    finalNotice !== true ? '최종 고시 원문' : '',
    !lineNumber ? '최종 고시번호' : '',
    !lineDate ? '시행일' : '',
    lineDrawing !== true ? '결정도면' : '',
  ].filter(Boolean)
  add(
    road,
    '별도 지정 ' + label(designatedLine),
    '사전 공고 ' +
      label(lineNotice) +
      ' · 최종 고시 ' +
      label(finalNotice) +
      ' · 도면 ' +
      label(lineDrawing) +
      ' · ' +
      (lineNumber ?? '번호 미정') +
      ' · ' +
      (lineDate ?? '시행일 미정') +
      (noticeConflict ? ' · 지정 여부와 최종 고시 정보 상충' : ''),
    noticeConflict
      ? '지정 여부·최종 고시·고시번호 및 시행일이 상충합니다. 원문으로 정정해 주세요.'
      : designatedLine == null
        ? '별도 건축선 지정 여부는 무엇인가요?'
        : designatedLine && noticeMissing.length
          ? '지정 구간의 누락 자료를 확인해 주세요. ' + noticeMissing.join('·')
          : '지정 범위와 효력을 검수하세요.',
    106026,
    106027,
    112180,
    112181,
  )
  add(
    road,
    '접도 ' + (frontageM ?? '미정') + 'm',
    '접도 예외 ' + label(frontageException),
    frontageM == null
      ? '접도 길이와 접도 예외의 근거가 있나요?'
      : '접도 길이·예외와 건축선 돌출 제한은 독립 검수하세요.',
    106020,
    106021,
    106028,
    106029,
  )
  const timing =
    !eventDate || !repealDate
      ? '시점 미확인'
      : eventDate === repealDate
        ? '시행 당일'
        : eventDate < repealDate
          ? '시행 전'
          : '시행 후'
  add(
    '폐지',
    repeal ?? '미지정',
    repeal
      ? '사용자 진술 · ' +
          why[repeal] +
          ' 자료 ' +
          (repealSource ?? '미확보') +
          ' · 후속 ' +
          (successorKey ?? '미확보') +
          ' · 잔존 ' +
          (residualSource ?? '미확보') +
          ' · ' +
          (eventType ?? '사건 미정') +
          ' ' +
          (eventDate ?? '미정') +
          ' / 시행 ' +
          (repealDate ?? '미정') +
          ' ' +
          timing +
          ' · 부칙 ' +
          label(transitionChecked)
      : '폐지·승계 여부를 추정하지 않습니다.',
    '개정문·부칙·신구대조표 및 잔존 근거의 독립성을 검수하세요. 구 규칙 승계 보류',
  )
  return checks
}
