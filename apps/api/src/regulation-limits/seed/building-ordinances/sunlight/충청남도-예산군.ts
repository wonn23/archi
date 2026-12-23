import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 예산군",
    "ordinanceTitle": "예산군 건축 조례",
    "officialId": "2121635",
    "promulgationNo": "3156",
    "effectiveFrom": "2026-04-09",
    "article": "제43조제2항",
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
      "article": "제43조제1항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공터에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "clauses": [
      {
        "article": "제43조제2항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장 및 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장 및 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다.",
        "note": null
      },
      {
        "article": "제43조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서 규정에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리를 2미터 이상 띄워 건축하는 다세대주택인 경우 영 제86조제3항제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제43조제4항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 조례로 정하는 거리는 다음 각 호와 같다.\n영 제86조제3항제2호가목의 경우: 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제43조제4항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 조례로 정하는 거리는 다음 각 호와 같다.\n영 제86조제3항제2호나목의 경우: 제1호에도 불구하고 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상",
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
        "sourceText": "전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리에 다음 각 호의 배율을 곱한 높이 이하로 한다.\n일반주거지역: 3배",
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
        "sourceText": "전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리에 다음 각 호의 배율을 곱한 높이 이하로 한다.\n준주거지역, 준공업지역: 4배",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "② 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 일조권 확보를 위하여 건축물의 높이제한은 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장 및 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다.\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당건축물 각 부분 높이의 2분의 1 이상\n① 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에는 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다.\n1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공터에 접하는 대지인 경우 <개정 2024.12.23.>\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우\n3. 담장과 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2121635",
    "verification": "SOURCE_CHECKED",
    "note": "구간이 제2항에 있다"
  }
})
