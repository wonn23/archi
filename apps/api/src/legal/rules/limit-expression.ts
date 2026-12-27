import {BadRequest} from 'fejl'

export const limitEngine = 'S4-A-v2'

// 상한의 적용 여부나 완화 수치를 결정하지 않는 검수용 산식이다.
export const limitExpressionV2 = (input: Record<string, unknown>) => {
  const {metric, maxPercent, conditionFlag, conditionNote} = input
  BadRequest.assert(
    metric === '건폐율' || metric === '용적률',
    '지원하지 않는 상한 종류입니다.',
  )
  BadRequest.assert(
    typeof maxPercent === 'number' && Number.isFinite(maxPercent),
    '상한 수치가 필요합니다.',
  )
  BadRequest.assert(
    conditionFlag === null ||
      conditionFlag === '건축물용도' ||
      conditionFlag === '성장관리계획구역',
    '검증되지 않은 상한 조건입니다.',
  )
  BadRequest.assert(
    conditionNote === null || typeof conditionNote === 'string',
    '조건 설명을 확인하세요.',
  )
  const building = metric === '건폐율'
  return {
    input,
    metric,
    rounding: '확정전반올림금지',
    formula: building
      ? '건축면적×100/법정 대지면적'
      : '용적률 산정 연면적×100/법정 대지면적',
    operation: {
      numerator: building ? 'buildingM2' : 'farAreaM2',
      denominator: 'siteM2',
      requiresPositive: true,
      inputUnit: '㎡',
      unit: '%',
      factor: 100,
      operator: '이하',
      threshold: maxPercent,
      branch: conditionFlag,
      conditionNote,
      decision:
        conditionFlag === '성장관리계획구역' ? '개별결정미확인' : '예외미확인',
      relaxationAllowed: false,
      verify: [
        '법정면적 공제·중복',
        '단서·별표 주석',
        '성장관리계획',
        '경제자유구역',
        '지구단위계획',
        '부칙·사건일',
      ],
    },
  }
}
