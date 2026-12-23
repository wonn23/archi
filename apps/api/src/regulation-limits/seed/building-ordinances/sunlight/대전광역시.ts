import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "대전광역시",
    "ordinanceTitle": "대전광역시 건축 조례",
    "officialId": "2177567",
    "promulgationNo": "6659",
    "effectiveFrom": "2026-10-08",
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
    "exemption": null,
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
          "minDistanceM": "2"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 단서에 따른 거리는 2미터 이상으로 한다.",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호가목의 경우: 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제43조제3항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호가목의 경우: 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 경우에는 0.8배) 이상",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호나목의 경우: 10미터 이상으로서 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」 에 따른 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제43조제3항제2호 예외1",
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
              "manual": "「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」 에 따른"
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
        "sourceText": "영 제86조제3항제2호 각 목에 따른 거리는 다음 각 호와 같다.\n영 제86조제3항제2호나목의 경우: 10미터 이상으로서 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배, 「도시 및 주거환경정비법」과 「도시재정비 촉진을 위한 특별법」, 「빈집 및 소규모주택 정비에 관한 특례법」 에 따른 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제43조제4항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 제1항을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "④ 담장과 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 제1항을 적용하지 아니한다.",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따른 건축물 각 부분의 높이는 다음 각 호에서 정하는 높이 이하로 한다.\n일반주거지역: 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접 대지경계선까지의 수평거리의 3배",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따른 건축물 각 부분의 높이는 다음 각 호에서 정하는 높이 이하로 한다.\n준주거지역 ㆍ 준공업지역: 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접 대지경계선까지의 수평거리의 4배",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 일조(日照) 등의 확보를 위하여 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.\n<개정 2024.2.16.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2177567",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다"
  }
})
