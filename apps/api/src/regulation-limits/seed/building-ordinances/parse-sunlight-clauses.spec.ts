import {describe, expect, it} from 'vitest'
import {readSunlightClauses, readTierProviso} from './parse-sunlight-clauses'

const read = (body: string, skip: number[] = []) =>
  readSunlightClauses('제36조', `제36조(일조 등) ${body}`, skip)

const FACING_LEAD =
  '영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.'
const SELF =
  '채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의'
const LOWER =
  '제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의'

describe('인동거리', () => {
  it('자기 높이 비율과 낮은 건축물 비율을 호마다 읽는다', () => {
    const clauses = read(
      `① ${FACING_LEAD}\n1. ${SELF} 1배(도시형 생활주택의 경우에는 0.5배) 이상\n2. ${LOWER} 0.8배(도시형 생활주택의 경우에는 0.4배) 이상`,
    )
    expect(clauses).toMatchObject([
      {
        article: '제36조제1항제1호',
        kind: '한도',
        effect: {
          baseBuilding: 'SELF',
          heightRatio: '1/1',
          urbanHousingHeightRatio: '1/2',
          minDistanceM: null,
        },
      },
      {
        article: '제36조제1항제2호',
        kind: '조건부한도',
        effect: {
          baseBuilding: 'LOWER',
          heightRatio: '4/5',
          urbanHousingHeightRatio: '2/5',
          minDistanceM: '10',
        },
      },
    ])
  })

  it('정비사업의 다른 비율은 조건을 단 예외 레코드로 나눈다', () => {
    const clauses = read(
      `① ${FACING_LEAD}\n1. ${SELF} 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」에 따른 정비사업의 경우에는 0.8배) 이상`,
    )
    expect(clauses).toHaveLength(2)
    expect(clauses[1]).toMatchObject({
      article: '제36조제1항제1호 예외1',
      kind: '조건부한도',
      condition: {manual: '「도시 및 주거환경정비법」에 따른 정비사업'},
      effect: {heightRatio: '4/5'},
    })
  })

  it('단지형 다세대주택 비율을 도시형 생활주택 전체의 비율로 쓰지 않는다', () => {
    const clauses = read(
      `① ${FACING_LEAD}\n1. ${SELF} 0.8배(도시형 생활주택의 경우에는 0.5배. 다만, 도시형 생활주택 중 단지형 다세대주택은 4미터 이상으로서 0.25배)`,
    )
    expect(clauses).toMatchObject([
      {effect: {urbanHousingHeightRatio: '1/2', minDistanceM: null}},
      {
        condition: {manual: '도시형 생활주택 중 단지형 다세대주택'},
        effect: {heightRatio: '1/4', minDistanceM: '4'},
      },
    ])
  })

  it('비율의 대상을 가리지 못하면 값을 넣지 않는다', () => {
    const [clause] = read(
      `① ${FACING_LEAD}\n1. ${SELF} 0.8배(기타의 경우에는 0.5배) 이상`,
    )
    expect(clause).toMatchObject({kind: '미구조화', effect: null})
  })
})

describe('그 밖의 항', () => {
  it('다세대주택 채광창 거리를 읽고, 창 넓이 0.5제곱미터는 거리로 보지 않는다', () => {
    const [clause] = read(
      '① 영 제86조제3항 단서에 따라 다세대주택은 채광을 위한 창문(창넓이가 세대당 0.5제곱미터 이상의 창을 말한다) 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리를 1.5미터 이상으로 한다.',
    )
    expect(clause).toMatchObject({
      metric: '채광창이격',
      kind: '한도',
      effect: {minDistanceM: '1.5'},
    })
  })

  it('도로 너비 20미터를 채광창 거리로 읽지 않고 적용제외로 둔다', () => {
    const [clause] = read(
      '① 영 제86조제2항에 따라 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 제1항을 적용하지 아니한다.',
    )
    expect(clause).toMatchObject({
      metric: '정북일조이격',
      kind: '적용제외',
      effect: {notApplied: ['정북일조이격']},
    })
  })

  it('복합형 상가건축물의 배수를 용도지역마다 읽는다', () => {
    const clauses = read(
      '① 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따른 높이는 수평거리의 다음 배수로 한다.\n1. 일반주거지역: 3배\n2. 준주거지역, 준공업지역: 4배',
    )
    expect(clauses).toMatchObject([
      {
        scope: {zones: ['일반주거지역']},
        effect: {maxHeightToDistanceRatio: '3/1'},
      },
      {
        scope: {zones: ['준주거지역', '준공업지역']},
        effect: {maxHeightToDistanceRatio: '4/1'},
      },
    ])
  })

  it('이미 읽은 항과 삭제된 항은 건너뛴다', () => {
    expect(read('① 구간 항\n② 삭제 <2020.1.1.>', [1])).toEqual([])
  })
})

describe('readTierProviso', () => {
  it('구간 항 머리말의 단서를 적용제외로 읽는다', () => {
    expect(
      readTierProviso(
        '제36조제1항',
        '① 거리는 다음 각 호와 같다. 다만, 담장의 경우에는 그러하지 아니하다. <개정 2020.1.1.>\n1. 높이 10미터 이하인 부분: 1.5미터 이상',
      ),
    ).toMatchObject({article: '제36조제1항 단서', kind: '적용제외'})
  })

  it('정남방향으로 띄우라는 단서는 적용제외로 보지 않는다', () => {
    expect(
      readTierProviso(
        '제40조제1항',
        '① 거리는 다음 각 호와 같다. 다만, 예정지역에서는 정남방향으로 띄어야 한다.\n1. 높이 10미터 이하인 부분: 1.5미터 이상',
      ),
    ).toMatchObject({kind: '미구조화', effect: null})
  })
})
