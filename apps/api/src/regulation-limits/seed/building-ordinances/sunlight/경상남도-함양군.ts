import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 함양군",
    "ordinanceTitle": "함양군 건축 조례",
    "officialId": "1921639",
    "promulgationNo": "2721",
    "effectiveFrom": "2024-04-17",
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
    "exemption": null,
    "clauses": [
      {
        "article": "제39조제2항",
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
        "sourceText": "② 영 제86조제3항 단서의 규정에 따라 정하는 거리는 1미터로 한다.<항 개정, 2016. 7. 15.>",
        "note": null
      },
      {
        "article": "제39조제3항",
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
        "sourceText": "영 제86조제3항제2호가목의 경우에는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물의 각 부분의 높이는 0.5배(도시형 생활주택의 경우에는 0.25배) 이상으로 거리를 띄어 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제39조제4항",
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
        "sourceText": "④ 영 제86조제3항제2호나목의 “건축조례로 정하는 거리”란 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배를 말한다)를 말한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상을 띄어 건축하여야 한다.\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 의 높이 의 2분의 1 이상\n[전항 개정 2024. 4. 17.]",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1921639",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
