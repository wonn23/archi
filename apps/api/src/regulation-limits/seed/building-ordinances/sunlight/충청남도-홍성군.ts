import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 홍성군",
    "ordinanceTitle": "홍성군 건축 조례",
    "officialId": "2194921",
    "promulgationNo": "3271",
    "effectiveFrom": "2026-12-15",
    "article": "제44조제1항",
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
        "article": "제44조제2항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물에 대하여 제1항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "② 담장과 연면적 10제곱미터 이하인 부속건축물에 대하여 제1항의 규정을 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제44조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 2미터 이상인 다세대주택의 경우 영 제86조제3항제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제44조제4항제1호",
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
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호가목의 경우 : 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배 이상)",
        "note": null
      },
      {
        "article": "제44조제4항제2호",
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
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호나목의 경우 : 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배 이상)",
        "note": null
      },
      {
        "article": "제44조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리에 다음 각 호의 배율을 곱한 높이 이하로 한다.\n일반주거지역 : 3배",
        "note": null
      },
      {
        "article": "제44조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리에 다음 각 호의 배율을 곱한 높이 이하로 한다.\n준주거지역, 준공업지역 : 4배",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2024. 3. 11.>\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터\n2. 높이 10미터 초과 17미터 이하인 부분: 인접대지경계선으로부터 5미터 <개정 2026.12.15.>\n3. 높이 17미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1 <개정 2026.12.15.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194921",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
