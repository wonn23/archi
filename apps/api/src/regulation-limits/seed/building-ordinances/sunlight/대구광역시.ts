import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "대구광역시",
    "ordinanceTitle": "대구광역시 건축 조례",
    "officialId": "2181437",
    "promulgationNo": "6551",
    "effectiveFrom": "2026-11-12",
    "article": "제40조제1항",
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
        "article": "제40조제2항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호의 규정에 따른 높이에 산입하지 아니하는 부분의 경우에는 제1항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "② 담장과 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호의 규정에 따른 높이에 산입하지 아니하는 부분의 경우에는 제1항의 규정을 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제40조제3항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지 수평거리는 다음 각 호와 같다.\n일반주거지역 : 3배 이하",
        "note": null
      },
      {
        "article": "제40조제3항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지 수평거리는 다음 각 호와 같다.\n준주거지역ㆍ준공업지역 : 4배 이하",
        "note": null
      },
      {
        "article": "제40조제4항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 제61조제2항",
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
        "sourceText": "④ 법 제61조제2항과 영 제86조제3항의 규정에 따라 다세대주택인 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리는 2미터 이상으로 한다.",
        "note": null
      },
      {
        "article": "제40조제5항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제40조제5항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제40조제5항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n제1호에도 불구하고 서로 마주 보는 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다) 중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상으로 하되 최소 10미터 이상",
        "note": null
      },
      {
        "article": "제40조제5항제2호 예외1",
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
              "manual": "「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업"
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
        "sourceText": "영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n제1호에도 불구하고 서로 마주 보는 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다) 중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고 「빈집 및 소규모주택 정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상으로 하되 최소 10미터 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역 또는 일반주거지역에서 일조권 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2024.02.20., 2026.10.30.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.02.20., 2026.10.30.>\n2. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상 <신설 2026.10.30.>\n3. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상 <개정 2024.02.20.> <제2호에서 이동 및 개정 2026.10.30.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2181437",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
