import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 장성군",
    "ordinanceTitle": "장성군 건축 조례",
    "officialId": "2179557",
    "promulgationNo": "2851",
    "effectiveFrom": "2026-10-23",
    "article": "제48조제1항",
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
    "exemption": {
      "article": "제48조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제48조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제48조제2항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제86조제1항에 따른 전용주거지역 또는 일반주거지역 안에서 도로변에 건축물을 건축하는 경우에 건축물의 미관향상을 위하여 도로 너비 20미터 이상의 도로에 4미터이상 접한 대지 상호간에 건축하는 건축물의 경우에는 제1항의 규정을 적용하지 아니한다. 다만, 인접대지에 5호 이상의 기존 공동주택이 있는 경우에는 제외한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제1항에 따른 전용주거지역 또는 일반주거지역 안에서 도로변에 건축물을 건축하는 경우에 건축물의 미관향상을 위하여 도로 너비 20미터 이상의 도로에 4미터이상 접한 대지 상호간에 건축하는 건축물의 경우에는 제1항의 규정을 적용하지 아니한다. 다만, 인접대지에 5호 이상의 기존 공동주택이 있는 경우에는 제외한다.",
        "note": null
      },
      {
        "article": "제48조제4항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 건축되는 공동주택을 갖춘 복합형 상가건축물의 높이제한의 산정을 위한 배수기준은 다음 각 호와 같다.\n일반주거지역 : 3배",
        "note": null
      },
      {
        "article": "제48조제4항제2호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "준주거지역"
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
                "준주거지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 건축되는 공동주택을 갖춘 복합형 상가건축물의 높이제한의 산정을 위한 배수기준은 다음 각 호와 같다.\n준주거지역 : 4배",
        "note": null
      },
      {
        "article": "제48조제5항",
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
        "sourceText": "⑤ 영 제86조제3항 단서에 따라 다세대주택의 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리는 1미터 이상으로 한다. (개정 2022.4.20.)",
        "note": null
      },
      {
        "article": "제48조제6항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.5배 (도시형 생활주택의 경우에는 0.25배)이상",
        "note": null
      },
      {
        "article": "제48조제6항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니하다.<개정 2026. 10. 23.>\n1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024. 3. 18., 2026. 10. 23.>\n2. 높이 10미터 초과 17미터 이하인 부분 : 인접 대지경계선으로부터 5미터 이상<개정 2024. 3. 18., 2026. 10. 23.>\n3. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<신설 2026. 10. 23.>\n③ 법 제61조제4항에 따른 2층 이하로서 높이가 8미터 이하인 건축물은 맞벽 건축하여 동시 시공하는 경우 제1항의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179557",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
