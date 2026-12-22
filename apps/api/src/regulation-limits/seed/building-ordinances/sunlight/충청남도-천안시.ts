import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 천안시",
    "ordinanceTitle": "천안시 건축 조례",
    "officialId": "2084345",
    "promulgationNo": "2873",
    "effectiveFrom": "2025-11-11",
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
    "exemption": null,
    "clauses": [
      {
        "article": "제38조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장·연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장·연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제38조제3항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항",
          "건축법 시행령 제86조제2항"
        ],
        "scope": {
          "buildingUses": [
            "다세대주택"
          ]
        },
        "condition": null,
        "effect": {
          "minDistanceM": "4"
        },
        "obligation": "필수",
        "sourceText": "③ 영 제86조제3항제1호 단서에 따라 다세대주택의 경우 영 제86조제2항제1호의 규정에 불구하고 채광을 위한 창문(창 넓이가 세대당 0.5제곱미터 이상의 창을 말한다. 이하 “채광창”이라 한다) 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리는 4미터 이상으로 하는 경우 영  제86조제3항제1호의 규정을 적용하지 아니한다. <개정 2016.12.21>",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "3/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 건축물 각 부분의 높이의 1.0배(도시형 생활 주택의 경우에는 0.6배, 공동주택의 리모델링과 「도시재정비촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거 환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업은 0.8배) 이상",
        "note": null
      },
      {
        "article": "제38조제4항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "공동주택의 리모델링과 「도시재정비촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거 환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 건축물 각 부분의 높이의 1.0배(도시형 생활 주택의 경우에는 0.6배, 공동주택의 리모델링과 「도시재정비촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거 환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업은 0.8배) 이상",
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
          "urbanHousingHeightRatio": "3/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주 보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활 주택의 경우에는 0.6배, 공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 정비촉진사업 및 「도시 및 주거환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업은 0.8배) 이상",
        "note": null
      },
      {
        "article": "제38조제4항제2호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "all": [
            {
              "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
            },
            {
              "manual": "공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 정비촉진사업 및 「도시 및 주거환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업"
            }
          ]
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주 보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활 주택의 경우에는 0.6배, 공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 정비촉진사업 및 「도시 및 주거환경 정비법」에 따른 정비사업, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 소규모주택정비사업은 0.8배) 이상",
        "note": null
      },
      {
        "article": "제38조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각 호와 같다.\n일반주거지역 : 3배 이하",
        "note": null
      },
      {
        "article": "제38조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각 호와 같다.\n준주거지역 : 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장·연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.<개정 2023.12.11.>\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2084345",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
