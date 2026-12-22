import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 여수시",
    "ordinanceTitle": "여수시 건축 조례",
    "officialId": "2161951",
    "promulgationNo": "2301",
    "effectiveFrom": "2026-08-14",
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
      "article": "제34조제5항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "2층 이하로서 높이가 8미터 이하인 건축물로서 맞벽 건축하여 동시 시공하는 경우",
        "단층 부속건축물로서 연면적의 합계가 10제곱미터 이하인 것(높이 3미터 이하인 것으로 한정한다)"
      ]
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
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 각 호 외의 부분 단서에서 “건축조례로 정하는 거리”란 1미터를 말한다.",
        "note": null
      },
      {
        "article": "제34조제3항",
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
          "urbanHousingHeightRatio": "1/1",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에서 “건축조례로 정하는 거리”란 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택 포함)를 말한다.",
        "note": null
      },
      {
        "article": "제34조제4항",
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
          "urbanHousingHeightRatio": "1/1",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "제3항에도 불구하고 영 제86조제3항제2호나목의 경우 10미터 이상으로서 , 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택 포함)의 거리 이상으로 한다.",
        "note": null
      },
      {
        "article": "제34조제6항제1호",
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
        "sourceText": "법 제61조제2항에도 불구하고「전통시장 및 상점가 육성을 위한 특별법」제53조의 경우 건축물의 각 부분의 높이는 다음 각 호와 같다.\n일반주거지역 : 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 3배 이하",
        "note": null
      },
      {
        "article": "제34조제6항제2호",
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
        "sourceText": "법 제61조제2항에도 불구하고「전통시장 및 상점가 육성을 위한 특별법」제53조의 경우 건축물의 각 부분의 높이는 다음 각 호와 같다.\n준주거지역 : 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.<개정 2022. 4. 21.>\n1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터.<개정 2024. 3. 12.>\n2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1<개정 2024. 3. 12.>\n⑤ 법 제61조제4항에 따라 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니하는 건축물은 다음 각 호와 같다.\n1. 2층 이하로서 높이가 8미터 이하인 건축물로서 맞벽 건축하여 동시 시공하는 경우\n2. 단층 부속건축물로서 연면적의 합계가 10제곱미터 이하인 것(높이 3미터 이하인 것으로 한정한다)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2161951",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
