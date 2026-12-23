import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 영천시",
    "ordinanceTitle": "영천시 건축 조례",
    "officialId": "2184413",
    "promulgationNo": "1444",
    "effectiveFrom": "2026-11-11",
    "article": "제39조제1항",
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
      "article": "제39조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제39조제2항제1호",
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
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동(棟)이상의 건축물이 서로 마주보고 있는 경우(한 동(棟)의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄워 건축하여야 한다.\n채광을 위한 창문 등이 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제39조제2항제2호",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동(棟)이상의 건축물이 서로 마주보고 있는 경우(한 동(棟)의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄워 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제39조제3항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속 건축물에 대해서는 제1항과 영 제86조제2항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "③ 담장과 연면적 10제곱미터 이하인 부속 건축물에 대해서는 제1항과 영 제86조제2항의 규정을 적용하지 아니한다. <개정 2026. 11. 11.>",
        "note": null
      },
      {
        "article": "제39조제5항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "다세대주택"
          ]
        },
        "condition": null,
        "effect": {
          "minDistanceM": "2"
        },
        "obligation": "필수",
        "sourceText": "⑤ 영 제86조제3항 단서에 따라 다세대주택의 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리가 2미터이상이어야 한다. <신설 2020.6.4.>",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "법 제61조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항의 규정에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축한 경우에는 법 제61조제1항에 따라 건축물의 각 부분을 정북방향으로 인접대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄워 건축하여야 한다.\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2024.9.26.>\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2024.9.26.>\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하는 경우 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <신설 2020.6.4.>\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184413",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
