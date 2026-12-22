import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 청송군",
    "ordinanceTitle": "청송군 건축 조례",
    "officialId": "1896103",
    "promulgationNo": "2318",
    "effectiveFrom": "2023-12-29",
    "article": "제30조제1항",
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
    "exemption": null,
    "clauses": [
      {
        "article": "제30조제2항 단서",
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
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제30조제2항제1호",
        "kind": "한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "공동주택"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightToDistanceRatio": "2/1"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항에 따른 공동주택의 경우에는 제1항에 적합하여야 할 뿐만 아니라 다음 각 호의 기준에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.\n건축물(기숙사를 제외한다)의 각 부분의 높이는 그 부분으로부터 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리의 2배(근린상업지역 또는 준주거지역의 건축물은 4배) 이하",
        "note": null
      },
      {
        "article": "제30조제2항제1호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "공동주택"
          ],
          "zones": [
            "근린상업지역",
            "준주거지역"
          ]
        },
        "condition": {
          "fact": "ZONE",
          "op": "IN",
          "value": [
            "근린상업지역",
            "준주거지역"
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항에 따른 공동주택의 경우에는 제1항에 적합하여야 할 뿐만 아니라 다음 각 호의 기준에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.\n건축물(기숙사를 제외한다)의 각 부분의 높이는 그 부분으로부터 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리의 2배(근린상업지역 또는 준주거지역의 건축물은 4배) 이하",
        "note": null
      },
      {
        "article": "제30조제2항제2호가목",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항에 따른 공동주택의 경우에는 제1항에 적합하여야 할 뿐만 아니라 다음 각 호의 기준에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다. 같은 대지에서 두 동 이상의 건축물이 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분의 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지일을 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조를 확보할 수 있는 거리 이상으로 할 수 있다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상",
        "note": null
      },
      {
        "article": "제30조제2항제2호나목",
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
        "sourceText": "영 제86조제3항에 따른 공동주택의 경우에는 제1항에 적합하여야 할 뿐만 아니라 다음 각 호의 기준에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다. 같은 대지에서 두 동 이상의 건축물이 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분의 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지일을 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조를 확보할 수 있는 거리 이상으로 할 수 있다.\n가목에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조 및 영 제86조제1항에 따라 전용주거지역과 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 뛰어 건축하여야 한다. <개정 2022.10.14.>\n1. 삭제(개정 2014.05.28)\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상 <개정 2023.12.29.>\n3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2023.12.29.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1896103",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
