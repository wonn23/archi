import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 봉화군",
    "ordinanceTitle": "봉화군 건축 조례",
    "officialId": "2166803",
    "promulgationNo": "3584",
    "effectiveFrom": "2026-09-03",
    "article": "제37조제1항",
    "tiers": [
      {
        "heightFromM": null,
        "heightToM": "10",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "1.5"
        }
      },
      {
        "heightFromM": "10",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제37조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제37조제2항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제2항"
        ],
        "scope": {
          "buildingUses": [
            "다세대주택"
          ]
        },
        "condition": null,
        "effect": {
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "② 법 제61조제2항 및 영 제86조제2항에 따라 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택의 경우에는 영 제86조제2항제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제37조제3항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지(冬至)를 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조(日照)를 확보할 수 있는 거리 이상으로 할 수 있다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제37조제3항제2호",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지(冬至)를 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조(日照)를 확보할 수 있는 거리 이상으로 할 수 있다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상 이어야 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 및 일반주거지역안에 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2023.12.28.>\n2. 높이 10미터 초과인 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2023.12.28.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로써 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다.\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2166803",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
