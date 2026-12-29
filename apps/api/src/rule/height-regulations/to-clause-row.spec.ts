import {describe, expect, it} from 'vitest'
import {RuleConditionError} from '@/common/errors/rule.error'
import type {RuleCondition} from '@/rule/entities/rule.entity'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import {toClauseRow} from './utils/to-clause-row'

const toRow = (all: RuleCondition[], values: object = {}) =>
  toClauseRow(
    toCurrentRule({
      regionCode: '47150',
      path: '제36조',
      sourceTitle: '김천시 건축 조례',
      status: '초안',
      ...values,
      rule: {
        id: '7',
        itemKey: '제1항',
        quote: '① 정북방향으로 띄어야 한다',
        conditions: {all, otherwise: false},
        result: {
          metric: '정북일조이격',
          kind: '한도',
          effect: {minDistanceM: '1.5'},
          note: null,
          obligation: '필수',
          delegatedBy: ['건축법 제61조제1항'],
          citesRepealedProvision: true,
        },
      },
    }),
  )

describe('일조·높이 조례 목록의 행', () => {
  it('지자체와 조문 위치, 값과 원문을 옮기고 조건이 없으면 null로 둔다', () => {
    expect(toRow([])).toMatchObject({
      id: '7',
      jurisdiction: '경상북도 김천시',
      ordinanceTitle: '김천시 건축 조례',
      article: '제36조제1항',
      metric: '정북일조이격',
      kind: '한도',
      obligation: '필수',
      effect: {minDistanceM: '1.5'},
      delegatedBy: ['건축법 제61조제1항'],
      citesRepealedProvision: true,
      sourceText: '① 정북방향으로 띄어야 한다',
      verificationStatus: '초안',
      scope: null,
      condition: null,
      note: null,
    })
  })

  it('용도지역·대지구분·용도는 적용 대상으로, 나머지는 조건식으로 나눈다', () => {
    const {scope, condition} = toRow([
      {field: '용도지역', op: 'in', value: ['일반주거지역']},
      {field: '용도', op: 'notIn', value: ['공동주택']},
      {field: '용도지역', op: 'in', value: ['준주거지역']},
      {
        any: [
          {field: '높이m', op: '<=', value: '8'},
          {not: {field: '대지구분', op: '=', value: '맞벽'}},
          {field: '수동확인', op: 'manual', value: '합의한 경우'},
        ],
      },
    ])
    expect(scope).toEqual({
      zones: ['일반주거지역'],
      excludedBuildingUses: ['공동주택'],
    })
    expect(condition).toEqual({
      all: [
        {fact: 'ZONE', op: 'IN', value: ['준주거지역']},
        {
          any: [
            {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
            {not: {fact: 'SITE_TYPE', op: 'EQ', value: '맞벽'}},
            {manual: '합의한 경우'},
          ],
        },
      ],
    })
  })

  it('근거 조문이 바뀌었으면 비고에 원문 확인을 안내한다', () => {
    expect(toRow([], {revision: CHANGED}).note).toContain(
      '원문을 확인해야 합니다',
    )
  })

  it('모르는 조건은 빠뜨리지 않고 오류로 알린다', () => {
    expect(() => toRow([{field: '모름', op: '=', value: '1'}])).toThrow(
      RuleConditionError,
    )
  })
})
