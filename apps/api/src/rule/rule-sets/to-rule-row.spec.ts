import {describe, expect, it} from 'vitest'
import {RuleConditionError} from '@/common/errors/rule.error'
import type {RuleSetType} from '@/rule/entities/rule-set.entity'
import type {RuleCondition} from '@/rule/entities/rule.entity'
import {CHANGED, toCurrentRule} from '@/rule/utils/current-rule.fixture'
import {toRuleRow} from './utils/to-rule-row'

const SETBACK = {
  metric: '건축선거리',
  distanceM: '3.00',
  maxDistanceM: null,
  measuredFrom: '건축물각부분',
  notes: [],
}

const toRow = (
  type: RuleSetType,
  all: RuleCondition[],
  result: object,
  values: object = {},
  otherwise = false,
) =>
  toRuleRow(
    type,
    toCurrentRule({
      ...values,
      rule: {itemKey: '제1호가목', conditions: {all, otherwise}, result},
    }),
  )

describe('운영 화면의 규칙 행', () => {
  it('대지 안의 공지는 대상과 거리, 그 밖의 조건을 나눠 적는다', () => {
    const row = toRow(
      '대지안의공지',
      [
        {field: '용도', op: 'in', value: ['공장']},
        {field: '용도지역', op: 'notIn', value: ['준공업지역']},
        {field: '용도바닥면적합계', op: '>=', value: '500.01'},
        {
          field: '그밖의조건',
          op: '맞으면제외',
          value: {label: '산업단지'},
        },
      ],
      SETBACK,
    )
    expect(row).toMatchObject({
      jurisdiction: '경상북도 김천시',
      category: '건축선',
      uses: ['공장'],
      excludedZones: ['준공업지역'],
      conditions: ['해당 용도 바닥면적 합계 500㎡ 초과', '산업단지이면 제외'],
      values: ['3m 이상', '건축물의 각 부분까지'],
      sourceArticle: '별표 4',
      revisionNote: null,
    })
  })

  it('그 밖의 건축물에 쓰는 줄과 거리를 적지 않은 줄을 알린다', () => {
    const row = toRow(
      '대지안의공지',
      [],
      {...SETBACK, distanceM: null},
      {},
      true,
    )
    expect(row.conditions).toEqual([
      '다른 기준이 하나도 맞지 않는 그 밖의 건축물',
    ])
    expect(row.values).toEqual(['거리를 직접 적지 않음'])
  })

  it('건물 용도는 용도분류 코드를 이름으로 바꾸고 조례에 맡긴 것을 구분한다', () => {
    const row = toRow(
      '건물용도',
      [
        {field: '용도지역', op: '=', value: '계획관리지역'},
        {field: '용도분류', op: 'in', value: ['4', '4.러-안마', '4.너']},
        {
          any: [
            {field: '층수', op: '<=', value: '4'},
            {field: '용도분류', op: 'in', value: ['27']},
          ],
        },
      ],
      {
        metric: '건축가능여부',
        verdict: '조례확인',
        list: '건축할수없는건축물',
        basis: '제71조제1항제19호',
        floorsByOrdinance: false,
      },
      {regionCode: '', sourceTitle: '국토의 계획 및 이용에 관한 법률 시행령'},
    )
    expect(row).toMatchObject({
      jurisdiction: '전국',
      authorityLevel: '시행령',
      category: '조례로 정함',
      zones: ['계획관리지역'],
      uses: [
        '제2종 근린생활시설',
        '안마시술소',
        '농기계수리시설·제조업소·수리점(농기계수리시설 제외)',
      ],
      conditions: ['(층수 4층 이하 또는 용도: 관광 휴게시설)'],
    })
  })

  it('공개공지는 구간별 비율을 적는다', () => {
    const row = toRow(
      '공개공지',
      [{field: '바닥면적', op: '>=', value: '5000'}],
      {
        metric: '공개공지면적',
        areaBase: '용도별바닥면적',
        ratio: {
          kind: '면적구간',
          bands: [
            {fromSqm: '5000', percent: '5'},
            {fromSqm: '10000', percent: '7'},
          ],
        },
        installation: null,
        relaxation: null,
        landscapingIncluded: '규정없음',
        notes: [],
        targetNote: null,
      },
    )
    expect(row.conditions).toEqual(['바닥면적 합계 5,000㎡ 이상'])
    expect(row.values).toEqual([
      '면적(5,000㎡ 이상 10,000㎡ 미만): 대지면적의 5% 이상',
      '면적(10,000㎡ 이상): 대지면적의 7% 이상',
    ])
  })

  it('건폐율·용적률, 높이, 주차 규칙의 값도 문장으로 적는다', () => {
    const limit = {metric: '건폐율', maxPercent: '60.000', minPercent: null}
    expect(toRow('건폐율용적률', [], {...limit, provisos: []}).values).toEqual([
      '60% 이하',
    ])
    const height = {metric: '최고층수', kind: '한도', obligation: '필수'}
    expect(
      toRow('높이제한', [], {...height, effect: {maxFloors: '4'}}).values,
    ).toEqual(['최고 4층', '한도 · 필수'])
    expect(
      toRow('부설주차장', [], {
        metric: '주차대수',
        formula: {
          kind: '면적구간',
          bands: [
            {overSqm: '50', baseSpaces: '1', sqmPerSpace: null},
            {overSqm: '150', baseSpaces: '1', sqmPerSpace: '100'},
          ],
        },
        reviewConditions: [],
        managementZones: [],
      }).values,
    ).toEqual(['50㎡ 초과: 1대', '150㎡ 초과: 1대 + 넘는 면적 100㎡당 1대'])
  })

  it('근거 조문이 바뀌면 알리고, 모르는 조건은 오류로 알린다', () => {
    const changed = toRow('대지안의공지', [], SETBACK, {revision: CHANGED})
    expect(changed.revisionNote).toContain('원문을 확인해야 합니다')
    expect(() =>
      toRow('대지안의공지', [{field: '모름', op: '=', value: '1'}], SETBACK),
    ).toThrow(RuleConditionError)
  })
})
