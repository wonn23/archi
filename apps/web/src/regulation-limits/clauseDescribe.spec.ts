import {describeClauseValue} from '@/regulation-limits/clauseDescribe'
import {describe, expect, it} from 'vitest'

describe('describeClauseValue', () => {
  it('값이 없으면 빈 목록을 돌려준다', () => {
    expect(describeClauseValue('scope', null)).toEqual([])
  })

  it('적용 대상을 항목별 문장으로 바꾼다', () => {
    expect(
      describeClauseValue('scope', {zones: ['전용주거지역', '일반주거지역']}),
    ).toEqual([{text: '용도지역: 전용주거지역, 일반주거지역'}])
  })

  it('정북 이격 구간을 높이 범위와 거리로 바꾼다', () => {
    const effect = {
      tiers: [
        {
          heightFromM: null,
          heightToM: '10',
          distance: {kind: 'FIXED_M', valueM: '1.5'},
        },
        {
          heightFromM: '10',
          heightToM: null,
          distance: {kind: 'HEIGHT_RATIO', ratio: '1/2'},
        },
      ],
    }
    expect(
      describeClauseValue('effect', effect).map((node) => node.text),
    ).toEqual([
      '높이 10m 이하: 인접대지경계선에서 1.5m 이상 이격',
      '높이 10m 초과: 인접대지경계선에서 해당 부분 높이의 1/2 이상 이격',
    ])
  })

  it('조건의 all·any·manual을 중첩 문장으로 바꾼다', () => {
    const condition = {
      all: [
        {fact: 'BUILDING_FLOORS', op: 'LTE', value: '2'},
        {any: [{manual: '소유자와 합의한 경우'}]},
      ],
    }
    expect(describeClauseValue('condition', condition)).toEqual([
      {
        text: '다음을 모두 충족',
        children: [
          {text: '층수 ≤ 2'},
          {
            text: '다음 중 하나 이상 충족',
            children: [{text: '소유자와 합의한 경우 (직접 확인)'}],
          },
        ],
      },
    ])
  })

  it('IN 연산은 목록으로 풀어 쓴다', () => {
    expect(
      describeClauseValue('condition', {
        fact: 'ZONE',
        op: 'IN',
        value: ['가', '나'],
      }),
    ).toEqual([{text: '용도지역이(가) 가, 나 중 하나'}])
  })

  it('적용 제외와 최대 층수·높이를 문장으로 바꾼다', () => {
    expect(
      describeClauseValue('effect', {notApplied: ['정북일조이격']}),
    ).toEqual([{text: '적용 제외: 정북일조이격'}])
    expect(describeClauseValue('effect', {maxFloors: '3'})).toEqual([
      {text: '최대 3층'},
    ])
    expect(describeClauseValue('effect', {maxHeightM: '12'})).toEqual([
      {text: '최대 높이 12m'},
    ])
  })

  it('최저 층수·높이와 완화 비율을 문장으로 바꾼다', () => {
    expect(
      describeClauseValue('effect', {minFloors: '3', maxFloors: '5'}),
    ).toEqual([{text: '최소 3층'}, {text: '최대 5층'}])
    expect(describeClauseValue('effect', {minHeightM: '8'})).toEqual([
      {text: '최소 높이 8m'},
    ])
    expect(
      describeClauseValue('effect', {
        relaxation: {
          maxRatio: '6/5',
          formula: '1 + 공개공지등면적 ÷ 대지면적',
        },
      }),
    ).toEqual([
      {text: '높이 한도 × 6/5 이하로 완화'},
      {text: '완화 산식: 높이 한도 × (1 + 공개공지등면적 ÷ 대지면적)'},
    ])
  })

  it('최소 이격이 null이면 문장을 만들지 않고 원본 JSON을 보여 준다', () => {
    expect(describeClauseValue('effect', {minDistanceM: null})).toEqual([
      {text: '{"minDistanceM":null}'},
    ])
  })

  it('모르는 식별자나 모양은 원본 JSON을 그대로 보여 준다', () => {
    expect(
      describeClauseValue('condition', {
        fact: 'NEW_FACT',
        op: 'LTE',
        value: '1',
      }),
    ).toEqual([{text: '{"fact":"NEW_FACT","op":"LTE","value":"1"}'}])
    expect(describeClauseValue('effect', {foo: 1})).toEqual([
      {text: '{"foo":1}'},
    ])
  })
})
