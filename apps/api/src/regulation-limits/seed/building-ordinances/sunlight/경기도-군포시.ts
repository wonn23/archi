import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 군포시",
    "ordinanceTitle": "군포시 건축 조례",
    "officialId": "2021999",
    "promulgationNo": "2266",
    "effectiveFrom": "2025-03-17",
    "article": "제38조제1항",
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
      "article": "제38조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제38조제2항",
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
        "sourceText": "② 영 제86조제3항 단서에 따라 다세대주택은 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 2미터 이상인 경우에는 영 제86조제3항제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제38조제4항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": "2/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면이 서로 마주보는 경우 벽면의 직각 방향으로 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.4배) 이상",
        "note": null
      },
      {
        "article": "제38조제4항제2호",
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축하는 경우 건축물의 각 부분은 정북 방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어서 건축하여야 한다. <개정 2024.1.8.>\n1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 정북방향으로 접하고 있는 인접대지 소유자와 합의한 동의서를 시장에게 제출하는 경우에는 법 제61조제1항부터 제3항까지를 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2021999",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
