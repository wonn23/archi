import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 의정부시",
    "ordinanceTitle": "의정부시 건축 조례",
    "officialId": "2163451",
    "promulgationNo": "3727",
    "effectiveFrom": "2026-08-19",
    "article": "제43조제1항",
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
      "article": "제43조제4항",
      "maxFloors": "1",
      "maxHeightM": "4",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제43조제2항",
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
          "minDistanceM": "1.5"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 단서에 따라 건축조례로 정하는 거리는 1.5미터를 말한다. <개정 2016.9.28.>",
        "note": null
      },
      {
        "article": "제43조제3항제1호",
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따른 거리는 다음 각 호와 같다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제43조제3항제2호",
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따른 거리는 다음 각 호와 같다.\n제1호에도 불구하고 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제43조제5항제1호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역"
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
                "일반주거지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "3/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 다음 각 호의 배율을 곱한 높이 이하로 한다.\n일반주거지역: 3배",
        "note": null
      },
      {
        "article": "제43조제5항제2호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 다음 각 호의 배율을 곱한 높이 이하로 한다.\n준주거지역, 준공업지역: 4배",
        "note": null
      },
      {
        "article": "제43조의2",
        "kind": "적용대상",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제54조제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "법 제54조제4항에 따라 건축물의 대지가 3 이상의 지역ㆍ지구에 걸치고 각 지역의 면적이 대지면적의 2분의 1에 미달하는 경우에는 각 해당 지역에 관한 규정을 적용한다.\n\n[본조신설 2026. 1. 9.]",
        "note": "대지가 여러 지역·지구에 걸치는 경우의 적용 기준"
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북(正北)방향의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다.<개정 2015. 10. 12., 2024. 2. 23.>\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 1층 이하로서 높이가 4미터 이하인 건축물의 경우에 정북방향(정남방향으로 띄어야 하는 경우를 포함한다)으로 접하고 있는 건축물 및 대지의 소유자와 합의한 경우에는 제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정 2017.11.15.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2163451",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
