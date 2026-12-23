import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "울산광역시 울주군",
    "ordinanceTitle": "울산광역시 울주군 건축 조례",
    "officialId": "2079721",
    "promulgationNo": "1686",
    "effectiveFrom": "2025-10-30",
    "article": "제53조제1항",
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
      "article": "제53조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제53조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장, 연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호다목과 라목에 따라 높이에 산입하지 아니하는 부분의 경우(한 동의 건축물의 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 제외한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장, 연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호다목과 라목에 따라 높이에 산입하지 아니하는 부분의 경우(한 동의 건축물의 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 제외한다.",
        "note": null
      },
      {
        "article": "제53조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리가 1.5미터 이상인 다세대주택의 경우 영 제86조제3항제1호를 적용하지 않는다. <개정 2007.5.10, 2013.10.24, 2015.12.31., 2024.5.2.>",
        "note": null
      },
      {
        "article": "제53조제5항제1호",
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
        "sourceText": "법 제61조제2항에도 불구하고 일반주거지역 및 준주거지역에 위치한 시장이 「전통시장 및 상점가 육성을 위한 특별법」에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에 건축물의 각 부분(준주거지역에서는 주택의 각 부분)의 높이는 그 부분으로부터 채광창이 향하는 방향으로의 인접대지경계선까지 수평거리의 다음 배수 이하로 한다.\n일반주거지역: 3배",
        "note": null
      },
      {
        "article": "제53조제5항제2호",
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
        "sourceText": "법 제61조제2항에도 불구하고 일반주거지역 및 준주거지역에 위치한 시장이 「전통시장 및 상점가 육성을 위한 특별법」에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에 건축물의 각 부분(준주거지역에서는 주택의 각 부분)의 높이는 그 부분으로부터 채광창이 향하는 방향으로의 인접대지경계선까지 수평거리의 다음 배수 이하로 한다.\n준주거지역: 4배",
        "note": null
      },
      {
        "article": "제53조제6항제1호",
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1.0배(도시형 생활주택의 경우에는 0.5배)",
        "note": null
      },
      {
        "article": "제53조제6항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리를 띄워 건축해야 한다. 다만, 담장, 연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호다목과 라목에 따라 높이에 산입하지 아니하는 부분의 경우(한 동의 건축물의 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 제외한다. <개정 2002.12.5, 2004.2.13, 2007.5.10, 2009.2.2, 2013.10.24., 2024.5.2.>\n1. 삭제 <2013.10.24>\n2. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상\n3. 높이 10미터 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 않을 수 있다. <신설 2000.12.27> <개정 2007.5.10, 2009.2.26., 2024.5.2.>\n1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2079721",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
