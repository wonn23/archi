import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 영암군",
    "ordinanceTitle": "영암군 건축 조례",
    "officialId": "2158047",
    "promulgationNo": "3022",
    "effectiveFrom": "2026-08-06",
    "article": "제35조제1항",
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
      "article": "제35조제5항",
      "maxFloors": "1",
      "maxHeightM": null,
      "conditions": []
    },
    "clauses": [
      {
        "article": "제35조제2항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제86조제1항에 따라 전용주거지역 또는 일반주거지역안에서 건축물을 건축하는 경우로서 건축물의 미관향상을 위하여 너비20미터 이상의 도로(자동차전용도로를 포함한다)에 6미터 이상 접한 대지상호간에 건축하는 건축물의 경우에는 제1항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역안에서 건축물을 건축하는 경우로서 건축물의 미관향상을 위하여 너비20미터 이상의 도로(자동차전용도로를 포함한다)에 6미터 이상 접한 대지상호간에 건축하는 건축물의 경우에는 제1항의 규정을 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제35조제3항",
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
        "sourceText": "③ 영 제86조제3항에 따라 채광을 위한 창문이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리가 2미터 이상인 다세대주택의 경우 영 제86조제3항제1호의 규정을 적용하지 아니한다. <개정 2016. 12. 15.>",
        "note": null
      },
      {
        "article": "제35조제4항제1호",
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
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물의 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택 포함) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제35조제4항제2호",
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
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물의 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주 보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택 포함) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제35조제6항",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역",
            "준주거지역",
            "준공업지역"
          ],
          "siteTypes": [
            "전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물"
          ]
        },
        "condition": {
          "all": [
            {
              "fact": "SITE_TYPE",
              "op": "EQ",
              "value": "전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물"
            },
            {
              "fact": "ZONE",
              "op": "IN",
              "value": [
                "일반주거지역",
                "준주거지역",
                "준공업지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하로 한다. 다만, 주변의 교통ㆍ경관ㆍ미관ㆍ일조ㆍ채광 및 통풍 등에 미치는 영향에 대한 영암 군계획위원회의 심의를 거쳐야 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 정북방향 인접대지 경계선으로부터 띄어야 할 건축물의 각 부분의 거리는 다음 각 호와 같다. <개정 2013. 5. 9., 2016. 12. 15., 2024. 2. 8.>\n1. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 건물 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 영 제2조제12호에 따른 부속건축물(1층 이하로서 면적이 10제곱미터 이하의 경우를 말한다)에 대하여 제1항 및 제2항을 적용하지 아니한다. <개정 2011. 12. 29.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2158047",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
