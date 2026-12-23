import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 김포시",
    "ordinanceTitle": "김포시 건축조례",
    "officialId": "2189267",
    "promulgationNo": "2336",
    "effectiveFrom": "2026-11-24",
    "article": "제34조제1항",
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
      "article": "제34조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제34조제2항",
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
        "sourceText": "② 영 제86조제3항 단서에서 조례가 정하는 거리라 함은 2미터를 말한다. <개정 2017. 6. 30.>",
        "note": null
      },
      {
        "article": "제34조제3항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른 경우에는 0.8배)이상",
        "note": null
      },
      {
        "article": "제34조제3항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른 경우에는 0.8배)이상",
        "note": null
      },
      {
        "article": "제34조제3항제2호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제34조제3항제2호 예외1",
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
              "manual": "「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른"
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축할 것.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비촉진을 위한 특별법」에 따른 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제34조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지 수평거리의 다음 각 호에 해당하는 배수 이하로 한다.\n일반주거지역 : 3배",
        "note": null
      },
      {
        "article": "제34조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지 수평거리의 다음 각 호에 해당하는 배수 이하로 한다.\n준주거지역 : 4배",
        "note": null
      },
      {
        "article": "제34조제5항제3호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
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
                "준공업지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지 수평거리의 다음 각 호에 해당하는 배수 이하로 한다.\n준공업지역 : 4배",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상을 띄어 건축하여야 한다. <개정 2020. 9. 29.>\n1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2013. 6. 14., 2023.12.29.>\n2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상 (개정 2013.6.14, 2023.12.29.)\n3. 삭제 <2013. 6. 14.>\n④ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우에는 2층 이하로서 높이가 8미터이하인 건축물에 대하여는 제1항을 적용하지 않는다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189267",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
