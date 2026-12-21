import {
  defineManualClauses,
  twoTiers,
} from '@/regulation-limits/seed/building-ordinances/manual/manual-clause'

const STREET_BLOCK = 'STREET_BLOCK_MAX_HEIGHT'
const EXCLUSIVE_LEAD =
  '② 법 제60조제2항에 따라 제1종전용주거지역 안에서의 건축물은 2층 이하로서 최고높이는 8미터 이하로 한다. 다만, 다음 각 호의 어느 하나에 해당하는 경우에는 그러하지 아니하다. <개정 2007.6.14., 2009.3.5., 2015.12.31., 2016.12.29.>'
const EXCLUSIVE_ITEMS = [
  '1. 1층의 바닥이 지표면으로부터 0.5미터를 넘는 높이에 있는 건축물로서 그 높이에 8미터를 가산한 높이가 12미터 이하인 건축물',
  '2. 지붕의 경사도가 3 : 10 이상인 건축물로서 높이 12미터 이하인 건축물',
  '3. 주택 외의 용도에 쓰이는 건축물(주택의 용도와 다른 용도가 복합된 건축물을 제외한다)로서 높이가 11미터 이하인 건축물',
]
const EXCLUSIVE_SCOPE = {zones: ['제1종전용주거지역']}
const FIRST_FLOOR_RAISED = {
  fact: 'FIRST_FLOOR_LEVEL_M' as const,
  op: 'GT' as const,
  value: '0.5',
}
const STEEP_ROOF = {
  fact: 'ROOF_PITCH' as const,
  op: 'GTE' as const,
  value: '3/10',
}
const NON_RESIDENTIAL = {
  all: [
    {not: {fact: 'BUILDING_USE' as const, op: 'IN' as const, value: ['주택']}},
    {manual: '주택의 용도와 다른 용도가 복합된 건축물이 아닐 것'},
  ],
}
const MARKET_COMPLEX = {
  fact: 'SITE_TYPE' as const,
  op: 'EQ' as const,
  value: '전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물',
}
const MARKET_LEAD =
  '⑤ 법 제61조제2항에도 불구하고 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 「전통시장 및 상점가 육성을 위한 특별법」에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에 건축물의 각 부분(준주거지역에서는 주택의 각 부분)의 높이는 그 부분으로부터 채광창이 향하는 방향으로의 인접대지경계선까지 수평거리의 다음 배수 이하로 한다. <개정 2007· 6·14, 2009· 3·5, 2016·12·29, 2020. 12. 29.>'

/**
 * 울산광역시 건축 조례 제53조(가로구역별 높이)·제55조(일조).
 * 제55조제1항이 '1. 삭제' 뒤에 번호를 다시 1., 2.로 매겨 자동 추출이 호를 나누지 못한 곳(원문 줄 단위로 나눔)
 */
export default defineManualClauses(
  {
    jurisdiction: '울산광역시',
    ordinanceTitle: '울산광역시 건축 조례',
    officialId: '2081597',
    promulgationNo: '3181',
    effectiveFrom: '2025-09-25',
    checkedAgainst: '사용자 제공 PDF(제3181호)와 같은 공포번호의 법제처 현행본',
  },
  [
    {
      article: '제53조제1항',
      kind: 'SCOPE',
      metric: STREET_BLOCK,
      delegatedBy: ['건축법 제60조제2항'],
      scope: {
        zones: ['전용주거지역', '준주거지역', '상업지역'],
        siteTypes: ['시가지경관지구', '지구단위계획구역', '도시개발구역'],
      },
      condition: null,
      effect: null,
      obligation: 'MUST',
      sourceText:
        '① 법 제60조제2항에 따라 시장이 가로구역별 건축물의 최고높이를 따로 정하는 지역·지구 및 구역은 다음과 같다. <개정 2001.4.18., 2002.11.15., 2007.6.14., 2009.3.5., 2017.12.28., 2018.5.17.>\n1. 전용주거지역·준주거지역·상업지역 또는 시가지경관지구\n2. 지구단위계획 또는 도시개발구역 등',
      note: '가로구역별 최고높이 값은 시장이 따로 지정·공고함(이 조례에 값 없음)',
    },
    {
      article: '제53조제2항',
      kind: 'LIMIT',
      metric: 'MAX_FLOORS',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: null,
      effect: {maxFloors: '2'},
      obligation: 'MUST',
      sourceText: [EXCLUSIVE_LEAD, ...EXCLUSIVE_ITEMS].join('\n'),
    },
    {
      article: '제53조제2항',
      kind: 'LIMIT',
      metric: 'MAX_HEIGHT_M',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: null,
      effect: {maxHeightM: '8'},
      obligation: 'MUST',
      sourceText: [EXCLUSIVE_LEAD, ...EXCLUSIVE_ITEMS].join('\n'),
    },
    {
      article: '제53조제2항 단서',
      kind: 'EXEMPT',
      metric: 'MAX_FLOORS',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: {any: [FIRST_FLOOR_RAISED, STEEP_ROOF, NON_RESIDENTIAL]},
      effect: {notApplied: ['MAX_FLOORS']},
      obligation: 'MUST',
      sourceText: [EXCLUSIVE_LEAD, ...EXCLUSIVE_ITEMS].join('\n'),
      note: "단서 각 호에 해당하면 본문(2층 이하·8m 이하)을 적용하지 않는다('그러하지 아니하다'). 높이는 각 호의 ALT_LIMIT로 정함",
    },
    {
      article: '제53조제2항제1호',
      kind: 'ALT_LIMIT',
      metric: 'MAX_HEIGHT_M',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: FIRST_FLOOR_RAISED,
      effect: {maxHeightM: '12'},
      obligation: 'MUST',
      sourceText: EXCLUSIVE_ITEMS[0],
      note: '1층 바닥 높이 + 8m가 12m 이하여야 한다. 엔진은 min(1층 바닥 높이 + 8, 12)로 본다',
    },
    {
      article: '제53조제2항제2호',
      kind: 'ALT_LIMIT',
      metric: 'MAX_HEIGHT_M',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: STEEP_ROOF,
      effect: {maxHeightM: '12'},
      obligation: 'MUST',
      sourceText: EXCLUSIVE_ITEMS[1],
    },
    {
      article: '제53조제2항제3호',
      kind: 'ALT_LIMIT',
      metric: 'MAX_HEIGHT_M',
      delegatedBy: ['건축법 제60조제2항'],
      scope: EXCLUSIVE_SCOPE,
      condition: NON_RESIDENTIAL,
      effect: {maxHeightM: '11'},
      obligation: 'MUST',
      sourceText: EXCLUSIVE_ITEMS[2],
    },
    {
      article: '제53조제3항',
      kind: 'PROCEDURE',
      metric: STREET_BLOCK,
      delegatedBy: ['건축법 제60조제2항'],
      scope: {zones: ['상업지역'], siteTypes: ['시가지경관지구']},
      condition: null,
      effect: null,
      obligation: 'MUST',
      sourceText:
        '③ 제1항에 따른 상업지역 또는 시가지경관지구 안에서 가로구역별 건축물의 최고높이를 지정·공고하는 경우에는 공고안을 작성하여 15일 이상 주민에게 공람한후 위원회의 심의를 거쳐야 한다. <개정 2009.3.5., 2016.12.29., 2018.5.17.>',
    },
    {
      article: '제53조제4항',
      kind: 'DEFER',
      metric: STREET_BLOCK,
      delegatedBy: ['건축법 제60조제2항'],
      scope: {siteTypes: ['지구단위계획구역', '도시개발구역']},
      condition: null,
      effect: null,
      obligation: 'MUST',
      sourceText:
        '④ 지구단위계획 또는 도시개발구역 등의 안에서의 건축물의 최고높이는 그 구역의 건축계획에서 정하는 기준에 따른다. <개정 2001· 4·18, 2016·12·29>',
    },
    {
      article: '제53조제5항',
      kind: 'DEFER',
      metric: STREET_BLOCK,
      delegatedBy: ['건축법 제60조제2항'],
      scope: null,
      condition: null,
      effect: null,
      obligation: 'MAY',
      sourceText:
        '⑤ 제3항에 따라 동일한 가로구역 안에서 건축물의 최고높이를 정하는 경우에는 건축물의 용도 및 형태에 따라 건축물의 높이를 다르게 정할 수 있다. <개정 2009·3·5, 2016·12·29>',
    },
    {
      article: '제53조제6항',
      kind: 'PROCEDURE',
      metric: STREET_BLOCK,
      delegatedBy: ['건축법 시행령 제82조'],
      scope: null,
      condition: null,
      effect: null,
      obligation: 'MAY',
      sourceText:
        '⑥ 가로구역별 건축물의 최고높이를 완화하여 적용할 필요가 있다고 판단되는 대지에 대해서는 영 제82조에서 정하는 바에 따라 건축위원회의 심의를 거쳐 최고높이를 완화하여 적용할 수 있다. <개정 2009·3·5, 2016·12·29>',
    },
    {
      article: '제55조제1항',
      kind: 'LIMIT',
      metric: 'NORTH_SETBACK',
      delegatedBy: ['건축법 시행령 제86조제1항'],
      scope: {zones: ['전용주거지역', '일반주거지역']},
      condition: null,
      effect: twoTiers('1.5', '1/2'),
      obligation: 'MUST',
      sourceText:
        '① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접대지 경계선으로부터 다음 각 호의 구분에 따라 거리를 띄워 건축하여야 한다. 다만, 담장, 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다. <개정 2002·11·15, 2003· 7· 1, 2007· 6·14, 2009·3·5, 2013·6·28, 2016·12·29, 2023. 12. 28.>\n1. 삭제〈2013·6·28〉\n1. 높이 10미터 이하인 부분: 인접대지 경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분: 인접대지 경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상',
      note: "'1. 삭제' 뒤에 번호를 다시 1., 2.로 매겨 원문 줄 단위로 호를 나눔. 제5조의2(리모델링이 쉬운 구조)는 정북방향 일조권 완화를 적용하지 않는다고 정함",
    },
    {
      article: '제55조제1항 단서',
      kind: 'EXEMPT',
      metric: 'NORTH_SETBACK',
      delegatedBy: [
        '건축법 시행령 제86조제1항',
        '건축법 시행령 제119조제1항제5호',
      ],
      scope: null,
      condition: {
        any: [
          {manual: '담장'},
          {manual: '연면적 10제곱미터 이하인 부속건축물'},
          {
            manual:
              '영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분',
          },
        ],
      },
      effect: {notApplied: ['NORTH_SETBACK']},
      obligation: 'MUST',
      sourceText:
        '다만, 담장, 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다.',
      note: '건축물 전체가 아니라 해당 부분·시설에 대한 제외',
    },
    {
      article: '제55조제3항',
      kind: 'LIMIT',
      metric: 'ADJACENT_WINDOW_DISTANCE',
      delegatedBy: ['건축법 제61조제2항', '건축법 시행령 제86조제3항'],
      scope: {buildingUses: ['다세대주택']},
      condition: null,
      effect: {minDistanceM: '2'},
      obligation: 'MUST',
      sourceText:
        '③ 법 제61조제2항 및 영 제86조제3항에 따라 다세대 주택인 경우 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지 경계선까지의 수평거리는 2미터 이상으로 한다. <신설 2009·3·5, 2016·12·29>',
    },
    {
      article: '제55조제4항',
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
                  '정북 방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우',
              },
              {
                manual:
                  '정북 방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우',
              },
            ],
          },
        ],
      },
      effect: {notApplied: ['NORTH_SETBACK', 'ADJACENT_WINDOW_DISTANCE']},
      obligation: 'MAY',
      sourceText:
        '④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항 또는 제3항을 적용하지 아니할 수 있다. <신설 2000·11·17, 개정 2007· 6·14, 2009· 3·5, 2016·12·29>\n1. 정북 방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우\n2. 정북 방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우',
    },
    {
      article: '제55조제5항제1호',
      kind: 'ALT_LIMIT',
      metric: 'LIGHTING_HEIGHT_RATIO',
      delegatedBy: ['건축법 제61조제2항'],
      scope: {zones: ['일반주거지역'], siteTypes: [MARKET_COMPLEX.value]},
      condition: {
        all: [
          MARKET_COMPLEX,
          {fact: 'ZONE', op: 'IN', value: ['일반주거지역']},
        ],
      },
      effect: {maxHeightToDistanceRatio: '3/1'},
      obligation: 'MUST',
      sourceText: `${MARKET_LEAD}\n1. 일반주거지역: 3배`,
      note: '높이 ≤ 채광창이 향하는 방향의 인접대지경계선까지 수평거리 × 3',
    },
    {
      article: '제55조제5항제2호',
      kind: 'ALT_LIMIT',
      metric: 'LIGHTING_HEIGHT_RATIO',
      delegatedBy: ['건축법 제61조제2항'],
      scope: {
        zones: ['준주거지역', '준공업지역'],
        siteTypes: [MARKET_COMPLEX.value],
      },
      condition: {
        all: [
          MARKET_COMPLEX,
          {fact: 'ZONE', op: 'IN', value: ['준주거지역', '준공업지역']},
        ],
      },
      effect: {maxHeightToDistanceRatio: '4/1'},
      obligation: 'MUST',
      sourceText: `${MARKET_LEAD}\n2. 준주거지역 및 준공업지역: 4배`,
      note: '준주거지역에서는 주택의 각 부분만. 높이 ≤ 수평거리 × 4',
    },
    {
      article: '제55조제6항제1호',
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
        '1. 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 건축물 각 부분 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상',
    },
    {
      article: '제55조제6항제2호',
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
        urbanHousingHeightRatio: '1/2',
        minDistanceM: '10',
      },
      obligation: 'MUST',
      sourceText:
        '2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상',
    },
  ],
)
