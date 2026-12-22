import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "인천광역시 옹진군",
    "ordinanceTitle": "옹진군 건축 조례",
    "officialId": "1984767",
    "promulgationNo": "2639",
    "effectiveFrom": "2024-11-13",
    "article": "제32조제1항",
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
        "article": "제32조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장·연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지아니하는 부분의 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장·연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지아니하는 부분의 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제32조제2항",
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
          "minDistanceM": "1.5"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 단서에 따라 다세대주택의 경우 영 제86조제2항제1호의 규정에도 불구하고 채광을 위한 창문(창넓이가 세대당 0.5제곱미터 이상의 창을 말한다 이하 \"채광창\"이라 한다) 등이 있는 벽면에는 직각방향으로 인접대지 경계선까지의 수평거리는 1.5미터 이상으로 한다.",
        "note": null
      },
      {
        "article": "제32조제4항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각호와 같다.\n일반주거지역 : 3배 이하",
        "note": null
      },
      {
        "article": "제32조제4항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각호와 같다.\n준주거지역 : 4배 이하",
        "note": null
      },
      {
        "article": "제32조제5항",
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
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이서로 마주보고 있는 경우에는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배「도시 및 주거환경정비법」과「도시재정비촉진을 위한 특별법」에 의한 경우에는 0.8배)거리이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제32조제5항 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」과「도시재정비촉진을 위한 특별법」에 의한"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이서로 마주보고 있는 경우에는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배「도시 및 주거환경정비법」과「도시재정비촉진을 위한 특별법」에 의한 경우에는 0.8배)거리이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제32조제6항",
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
          "urbanHousingHeightRatio": "2/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "제5항에도 불구하고 영 제86조제3항제2호나목에 따라 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.4배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 의한 경우에는 0.6배)이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제32조제6항 예외1",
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
              "manual": "「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 의한"
            }
          ]
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "3/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "제5항에도 불구하고 영 제86조제3항제2호나목에 따라 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.4배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」에 의한 경우에는 0.6배)이상 띄어 건축하여야 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는일반주거지역안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. 다만, 담장·연면적 10제곱미터이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지아니하는 부분의 경우에는 그러하지 아니하다.\n1.  <삭  제> (2015.12.31)\n2. 높이 10미터이하인 부분：인접대지경계선으로부터 1.5미터이상<개정2024.3.13.>\n3. 높이 10미터를 초과하는 부분：인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상<개정2024.3.13.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1984767",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
