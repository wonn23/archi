import {describe, expect, it} from 'vitest'
import {limitExpressionV2} from './limit-expression'

describe('검수대기 상한 산식', () => {
  for (const [metric, numerator, formula] of [
    ['건폐율', 'buildingM2', '건축면적×100/법정 대지면적'],
    ['용적률', 'farAreaM2', '용적률 산정 연면적×100/법정 대지면적'],
  ]) {
    it.each([null, '건축물용도', '성장관리계획구역'])(
      metric + ' 조건 %s의 단위·분자·완화 금지를 보존한다',
      (conditionFlag) => {
        const input = Object.freeze({
          metric,
          maxPercent: 60.5,
          conditionFlag,
          conditionNote: conditionFlag ? '원문 확인' : null,
        })
        expect(limitExpressionV2(input)).toEqual({
          input,
          metric,
          formula,
          rounding: '확정전반올림금지',
          operation: {
            numerator,
            denominator: 'siteM2',
            factor: 100,
            operator: '이하',
            unit: '%',
            inputUnit: '㎡',
            requiresPositive: true,
            threshold: 60.5,
            branch: conditionFlag,
            conditionNote: input.conditionNote,
            decision:
              conditionFlag === '성장관리계획구역'
                ? '개별결정미확인'
                : '예외미확인',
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
        })
      },
    )
  }
  it.each([
    {metric: '높이'},
    {maxPercent: null},
    {maxPercent: Infinity},
    {conditionFlag: '미지정'},
    {conditionNote: 42},
  ])('검증되지 않은 입력을 거부한다 %j', (fields) => {
    expect(() =>
      limitExpressionV2({
        metric: '건폐율',
        maxPercent: 60,
        conditionFlag: null,
        conditionNote: null,
        ...fields,
      }),
    ).toThrow()
  })
})
