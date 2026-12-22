import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 하동군",
    "ordinanceTitle": "하동군 건축 조례",
    "officialId": "2183929",
    "promulgationNo": "2775",
    "effectiveFrom": "2026-11-10",
    "article": "제28조제1항",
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
        "heightToM": "17",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "5"
        }
      },
      {
        "heightFromM": "17",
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
        "article": "제28조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우로써 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우로써 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제28조제2항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "7/10",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 조례로 정하는 거리는 다음 각 호과 같다.\n영 제86조제3항제2호 가목에 따라 같은 대지 안에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.7배(도시형 생활주택의 경우에는 0.5배)이상 띄어야 한다.",
        "note": null
      },
      {
        "article": "제28조제2항제2호",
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
          "heightRatio": "7/10",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 조례로 정하는 거리는 다음 각 호과 같다.\n제1호에도 불구하고 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주 보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.7배(도시형 생활주택의 경우에는 0.5배) 거리 이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제28조제3항",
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
        "sourceText": "③ 영 제86조제3항의 단서에 따른 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지 수평거리를 2미터 이상으로 한다. <신설 2018.12.11.>",
        "note": null
      },
      {
        "article": "제28조제4항",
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
          "maxHeightToDistanceRatio": "3/1"
        },
        "obligation": "필수",
        "sourceText": "법 제61조 및 영 제86조제3항제1호에도 불구하고, 「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 3배 이하로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역과 일반주거지역안에서 건축하는 건축물은 일조 등의 확보를 위하여 정북방향(正北方向)의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. 다만, 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우로써 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. <개정 2015.11.23., 2026. 11. 10.>\n1. <삭제 2015.11.23.>\n2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2015.11.23., 개정  2024.2.5.>\n3. 높이 10미터 초과 17미터 이하인 부분 : 인접대지경계선으로부터 5미터 이상 <개정 2015.11.23., 2024.2.5., 2026. 11. 10.>\n4. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026. 11. 10.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2183929",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
