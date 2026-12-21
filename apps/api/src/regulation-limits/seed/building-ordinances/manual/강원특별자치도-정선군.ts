import {
  defineManualClauses,
  twoTiers,
} from '@/regulation-limits/seed/building-ordinances/manual/manual-clause'

/** 정선군 건축 조례 제36조. 제1항제2호 단서(아파트 3분의 2)가 있어 자동 추출이 못 읽은 곳 */
export default defineManualClauses(
  {
    jurisdiction: '강원특별자치도 정선군',
    ordinanceTitle: '정선군 건축 조례',
    officialId: '1927417',
    promulgationNo: '3035',
    effectiveFrom: '2024-05-13',
    checkedAgainst: '사용자 제공 PDF(제3035호)와 같은 공포번호의 법제처 현행본',
  },
  [
    {
      article: '제36조제1항',
      kind: 'LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {zones: ['전용주거지역', '일반주거지역']},
      condition: null,
      effect: twoTiers('1.5', '1/2'),
      obligation: 'MUST',
      sourceText:
        '① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어야 한다.1. 높이 10미터이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2024.5.13.>2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분 1이상. 다만, 아파트는 3분의 2이상으로 한다. <개정 2022.09.27., 2024.5.13.>',
      note: "제2호 원문은 '2분 1이상'(의 빠짐). 2분의 1로 읽음",
    },
    {
      article: '제36조제1항제2호',
      kind: 'ALT_LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {buildingUses: ['아파트']},
      condition: {fact: 'BUILDING_USE', op: 'IN', value: ['아파트']},
      effect: twoTiers('1.5', '2/3'),
      obligation: 'MUST',
      sourceText:
        '2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분 1이상. 다만, 아파트는 3분의 2이상으로 한다. <개정 2022.09.27., 2024.5.13.>',
      note: '호 안 단서. 10m 이하 구간(1.5m)은 제1호 그대로',
    },
    {
      article: '제36조제2항',
      kind: 'EXEMPT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 제61조제4항'],
      scope: null,
      condition: {
        all: [
          {fact: 'BUILDING_FLOORS', op: 'LTE', value: '2'},
          {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
          {
            any: [
              {manual: '대지의 정북방향이 건축이 금지된 공지와 접한 경우'},
              {manual: '정북방향으로 접하는 대지의 소유자와 합의한 경우'},
            ],
          },
        ],
      },
      effect: {notApplied: ['NORTH_SETBACK']},
      obligation: 'MUST',
      sourceText:
        '② 법 제61조제4항에 따라 2층 이하로서 높이가 8미터이하인 건축물이 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항의 규정을 적용하지 아니한다.1. 대지의 정북방향이 건축이 금지된 공지와 접한 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우',
      note: "문구가 '적용하지 아니한다'라 MUST로 두되, 각 호 충족 여부는 사실 확인이 필요함",
    },
    {
      article: '제36조제3항',
      kind: 'LIMIT',
      metric: 'ADJACENT_WINDOW_DISTANCE',
      delegatedBy: ['건축법 시행령 제86조제3항'],
      scope: {buildingUses: ['다세대주택']},
      condition: null,
      effect: {minDistanceM: '2'},
      obligation: 'MUST',
      sourceText:
        '③ 영 제86조제3항 단서에 따라 다세대주택의 경우 영 제86조제2항제1호 규정에도 불구하고 채광이 있는 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리는 2m이상으로 한다.<개정 2017.12.29.>',
      note: "원문의 '영 제86조제2항제1호'는 제3항제1호를 가리키는 것으로 보임(원문대로 둠)",
    },
    {
      article: '제36조제4항제1호',
      kind: 'LIMIT',
      metric: 'APARTMENT_SPACING',
      delegatedBy: ['건축법 시행령 제86조제3항제2호'],
      scope: null,
      condition: null,
      effect: {
        baseBuilding: 'SELF',
        heightRatio: '1/1',
        urbanHousingHeightRatio: '1/1',
        minDistanceM: null,
      },
      obligation: 'MUST',
      sourceText:
        '1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배 이상(도시형 생활주택의 경우를 포함한다) <개정 2022.09.27.>',
    },
    {
      article: '제36조제4항제2호',
      kind: 'ALT_LIMIT',
      metric: 'APARTMENT_SPACING',
      delegatedBy: ['건축법 시행령 제86조제3항제2호'],
      scope: null,
      condition: {
        manual:
          '서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우',
      },
      effect: {
        baseBuilding: 'LOWER',
        heightRatio: '1/1',
        urbanHousingHeightRatio: '1/1',
        minDistanceM: '10',
      },
      obligation: 'MUST',
      sourceText:
        '2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배 이상(도시형 생활주택의 경우를 포함한다) <개정 2022.09.27.> <전문개정 2024.5.13.>',
    },
  ],
)
