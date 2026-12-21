import {
  defineManualClauses,
  twoTiers,
} from '@/regulation-limits/seed/building-ordinances/manual/manual-clause'

const FACING_CONDITION = {
  manual:
    '서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우',
}

/** 충주시 건축 조례 제34조. 제1항제4호(높이 20m 이상 공동주택 1배·0.6배)가 있어 자동 추출이 못 읽은 곳 */
export default defineManualClauses(
  {
    jurisdiction: '충청북도 충주시',
    ordinanceTitle: '충주시 건축 조례',
    officialId: '2126689',
    promulgationNo: '2527',
    effectiveFrom: '2026-04-30',
    checkedAgainst: '사용자 제공 PDF(제2527호, 11~12쪽)와 법제처 현행본',
  },
  [
    {
      article: '제34조제1항',
      kind: 'LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {zones: ['전용주거지역', '일반주거지역']},
      condition: null,
      effect: twoTiers('1.5', '1/2'),
      obligation: 'MUST',
      sourceText:
        '① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축할 때에는 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. 다만, 담장과 부속건축물로서 연면적 10제곱미터 미만이면 예외로 한다.1. 높이 10미터 이하인 부분 : 1.5미터 이상2. 삭제3. 높이 10미터를 초과하는 부분 : 건축물 각 부분 높이의 2분의 1 이상',
      note: '제2호는 삭제됨. 제4호는 따로 ALT_LIMIT로 둠',
    },
    {
      article: '제34조제1항 단서',
      kind: 'EXEMPT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: null,
      condition: {manual: '담장과 부속건축물로서 연면적 10제곱미터 미만'},
      effect: {notApplied: ['NORTH_SETBACK']},
      obligation: 'MUST',
      sourceText:
        '다만, 담장과 부속건축물로서 연면적 10제곱미터 미만이면 예외로 한다.',
    },
    {
      article: '제34조제1항제4호',
      kind: 'ALT_LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {buildingUses: ['공동주택']},
      condition: {
        all: [
          {fact: 'BUILDING_USE', op: 'IN', value: ['공동주택']},
          {fact: 'BUILDING_HEIGHT_M', op: 'GTE', value: '20'},
        ],
      },
      effect: {
        tiers: [
          {
            heightFromM: null,
            heightToM: null,
            distance: {kind: 'HEIGHT_RATIO', ratio: '1/1'},
          },
        ],
      },
      obligation: 'MUST',
      sourceText:
        '4. 높이 20미터 이상의 공동주택은 건축물 각 부분 높이의 1배. 다만, 정북방향에 건축하고자 하는 높이 이상의 기존 공동주택이 있는 경우(택지개발지구 내 지구단위계획으로 층수가 결정된 공동주택부지와 분양승인이 완료된 공동주택부지 포함)에는 0.6배',
      note: '높이 20m 이상 공동주택 전체 부분에 높이의 1배',
    },
    {
      article: '제34조제1항제4호 단서',
      kind: 'ALT_LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {buildingUses: ['공동주택']},
      condition: {
        all: [
          {fact: 'BUILDING_USE', op: 'IN', value: ['공동주택']},
          {fact: 'BUILDING_HEIGHT_M', op: 'GTE', value: '20'},
          {
            manual:
              '정북방향에 건축하고자 하는 높이 이상의 기존 공동주택이 있는 경우(택지개발지구 내 지구단위계획으로 층수가 결정된 공동주택부지와 분양승인이 완료된 공동주택부지 포함)',
          },
        ],
      },
      effect: {
        tiers: [
          {
            heightFromM: null,
            heightToM: null,
            distance: {kind: 'HEIGHT_RATIO', ratio: '3/5'},
          },
        ],
      },
      obligation: 'MUST',
      sourceText:
        '다만, 정북방향에 건축하고자 하는 높이 이상의 기존 공동주택이 있는 경우(택지개발지구 내 지구단위계획으로 층수가 결정된 공동주택부지와 분양승인이 완료된 공동주택부지 포함)에는 0.6배',
      note: '조건이 미정이면 엔진은 검토필요로 표시',
    },
    {
      article: '제34조제2항',
      kind: 'EXEMPT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제2항제1호'],
      scope: {excludedBuildingUses: ['공동주택']},
      condition: {
        all: [
          {not: {fact: 'BUILDING_USE', op: 'IN', value: ['공동주택']}},
          {fact: 'ROAD_WIDTH_M', op: 'GTE', value: '20'},
          {
            manual:
              '너비 20미터 이상의 도로(자동차 전용도로 포함)에 접한 대지(도로와 대지 사이에 도시계획시설인 완충녹지가 있으면 그 대지 포함) 상호 간에 건축하는 경우',
          },
        ],
      },
      effect: {notApplied: ['NORTH_SETBACK']},
      obligation: 'MUST',
      sourceText:
        '② 영 제86조제2항제1호 각 목에 따라 건축물을 건축(공동주택 제외)하는 경우로서 너비 20미터 이상의 도로(자동차 전용도로를 포함한다)에 접한 대지(도로와 대지 사이에 도시계획시설인 완충녹지가 있으면 그 대지를 포함한다) 상호 간에 건축(공동주택 제외)할 때에는 건축물의 미관을 위하여 제1항의 규정을 적용하지 않는다.',
    },
    {
      article: '제34조제3항',
      kind: 'EXEMPT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 제61조제4항'],
      scope: null,
      condition: {
        all: [
          {fact: 'BUILDING_FLOORS', op: 'LTE', value: '2'},
          {fact: 'BUILDING_HEIGHT_M', op: 'LTE', value: '8'},
          {
            manual:
              '대지의 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지가 접한 경우',
          },
        ],
      },
      effect: {notApplied: ['NORTH_SETBACK']},
      obligation: 'MUST',
      sourceText:
        '③ 법 제61조제4항에 따라 일조 등의 확보를 위한 건축물의 높이 제한을 받지 않는 경우는 2층 이하로서 높이가 8미터 이하인 건축물로서 대지의 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지가 접한 경우로 한정한다.',
    },
    {
      article: '제34조제4항',
      kind: 'LIMIT',
      metric: 'ADJACENT_WINDOW_DISTANCE',
      delegatedBy: ['건축법 시행령 제86조제3항'],
      scope: {buildingUses: ['다세대주택']},
      condition: null,
      effect: {minDistanceM: '1'},
      obligation: 'MUST',
      sourceText:
        '④ 영 제86조제3항 각 호 외의 부분 단서에 따른 다세대주택은 영 제86조제3항제1호에도 불구하고 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리는 1미터 이상으로 한다.',
    },
    {
      article: '제34조제5항제1호',
      kind: 'LIMIT',
      metric: 'APARTMENT_SPACING',
      delegatedBy: ['건축법 시행령 제86조제3항제2호'],
      scope: null,
      condition: null,
      effect: {
        baseBuilding: 'SELF',
        heightRatio: '1/1',
        urbanHousingHeightRatio: '1/2',
        minDistanceM: null,
      },
      obligation: 'MUST',
      sourceText:
        '1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1.0배(도시형 생활주택은 0.5배) 이상',
      note: '같은 대지에서 두 동 이상이 서로 마주보고 있을 때(제5항 본문)',
    },
    {
      article: '제34조제5항제2호',
      kind: 'ALT_LIMIT',
      metric: 'APARTMENT_SPACING',
      delegatedBy: ['건축법 시행령 제86조제3항제2호'],
      scope: null,
      condition: FACING_CONDITION,
      effect: {
        baseBuilding: 'LOWER',
        heightRatio: '1/1',
        urbanHousingHeightRatio: '1/2',
        minDistanceM: '10',
      },
      obligation: 'MUST',
      sourceText:
        '2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상 띄어 건축하여야 한다.',
    },
  ],
)
