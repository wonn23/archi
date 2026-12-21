import {
  defineManualClauses,
  twoTiers,
} from '@/regulation-limits/seed/building-ordinances/manual/manual-clause'

/** 원주시 건축 조례 제38조. 제1항제3호 단서(아파트 3분의 2)가 있어 자동 추출이 못 읽은 곳 */
export default defineManualClauses(
  {
    jurisdiction: '강원특별자치도 원주시',
    ordinanceTitle: '원주시 건축 조례',
    officialId: '2106793',
    promulgationNo: '2592',
    effectiveFrom: '2025-12-31',
    checkedAgainst: '사용자 제공 PDF(제2592호)와 같은 공포번호의 법제처 현행본',
  },
  [
    {
      article: '제38조제1항',
      kind: 'LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: null,
      condition: null,
      effect: twoTiers('1.5', '1/2'),
      obligation: 'MUST',
      sourceText:
        '① 영 제86조제1항에서 “건축조례로 정하는 거리”란 다음 각 호와 같다. <개정 2013. 4. 19., 2016. 4. 15., 2016. 12. 30., 2024. 5. 17.>\n1. 삭제 <2013. 4. 19.>\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상. 다만, 아파트는 3분의 2 이상으로 한다.',
      note: '제1호는 삭제됨',
    },
    {
      article: '제38조제1항제3호',
      kind: 'ALT_LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {buildingUses: ['아파트']},
      condition: {fact: 'BUILDING_USE', op: 'IN', value: ['아파트']},
      effect: twoTiers('1.5', '2/3'),
      obligation: 'MUST',
      sourceText:
        '3. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상. 다만, 아파트는 3분의 2 이상으로 한다.',
      note: '호 안 단서. 10m 이하 구간(1.5m)은 제2호 그대로',
    },
    {
      article: '제38조제2항',
      kind: 'LIMIT',
      metric: 'ADJACENT_WINDOW_DISTANCE',
      delegatedBy: ['건축법 시행령 제86조제3항'],
      scope: null,
      condition: null,
      effect: {minDistanceM: '1'},
      obligation: 'MUST',
      sourceText:
        '② 영 제86조제3항 단서에서 “건축조례로 정하는 거리”란 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리는 1미터 이상으로 한다. <개정 2016. 4. 15., 2016. 12. 30.>',
    },
    {
      article: '제38조제3항제1호',
      kind: 'LIMIT',
      metric: 'APARTMENT_SPACING',
      delegatedBy: ['건축법 시행령 제86조제3항제2호'],
      scope: null,
      condition: null,
      effect: {
        baseBuilding: 'SELF',
        heightRatio: '1/1',
        urbanHousingHeightRatio: null,
        minDistanceM: null,
      },
      obligation: 'MUST',
      sourceText:
        '1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배 이상',
      note: '같은 대지에서 두 동 이상이 서로 마주보는 경우(제3항 본문)',
    },
    {
      article: '제38조제3항제2호',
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
        urbanHousingHeightRatio: '4/5',
        minDistanceM: '10',
      },
      obligation: 'MUST',
      sourceText:
        '2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.8배) 이상',
    },
    {
      article: '제38조제4항',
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
              {
                manual:
                  '담장과 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물',
              },
              {
                manual:
                  '대지의 정북방향(正北方向)으로 건축이 금지된 공지가 접한 경우',
              },
              {
                manual:
                  '정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우',
              },
            ],
          },
        ],
      },
      effect: {
        notApplied: [
          'NORTH_SETBACK',
          'ADJACENT_WINDOW_DISTANCE',
          'APARTMENT_SPACING',
        ],
      },
      obligation: 'MAY',
      sourceText:
        '④ 법 제61조제4항에 따른 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하면 법 제61조제1항부터 제3항까지의 규정을 적용하지 않을 수 있다.\n1. 담장과 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물\n2. 대지의 정북방향(正北方向)으로 건축이 금지된 공지가 접한 경우\n3. 정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우',
      note: '법 제61조제1항부터 제3항까지를 적용하지 않을 수 있다(재량)',
    },
  ],
)
