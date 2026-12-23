import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 고양시",
    "ordinanceTitle": "고양시 건축 조례",
    "officialId": "2011341",
    "promulgationNo": "2885",
    "effectiveFrom": "2025-01-10",
    "article": "제41조제1항",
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
      "article": "제41조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "법 제61조제3항제7호 및 제8호에 해당하는 경우",
        "영 제86조제6항 각 호에 해당하는 경우"
      ]
    },
    "clauses": [
      {
        "article": "제41조제2항",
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
        "sourceText": "② 영 제86조제3항에 따라 다세대주택의 경우에는 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 거리가 1.5미터 이상일 경우 영 제86조제3항제1호를 적용하지 아니한다. <개정 2020.10.6.>",
        "note": null
      },
      {
        "article": "제41조제3항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에서 “건축조례로 정하는 거리”는 다음 각 호와 같다.\n가목의 경우에는 1배 이상. 다만, 「주택법 시행령」제10조의 도시형 생활주택은 0.5배 이상으로 할 수 있으며, 공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거환경정비법」에 따른 정비사업은 0.8배 이상으로 할 수 있다.",
        "note": null
      },
      {
        "article": "제41조제3항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거환경정비법」에 따른 정비사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에서 “건축조례로 정하는 거리”는 다음 각 호와 같다.\n가목의 경우에는 1배 이상. 다만, 「주택법 시행령」제10조의 도시형 생활주택은 0.5배 이상으로 할 수 있으며, 공동주택의 리모델링과 「도시재정비 촉진을 위한 특별법」에 따른 재정비촉진사업 및 「도시 및 주거환경정비법」에 따른 정비사업은 0.8배 이상으로 할 수 있다.",
        "note": null
      },
      {
        "article": "제41조제3항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에서 “건축조례로 정하는 거리”는 다음 각 호와 같다.\n가목에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.4배) 이상으로 할 것",
        "note": null
      },
      {
        "article": "제42조제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지 수평거리의 다음 각 호에 해당하는 배수 이내로 한다.\n일반주거지역 : 3배",
        "note": null
      },
      {
        "article": "제42조제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지 수평거리의 다음 각 호에 해당하는 배수 이내로 한다.\n준주거지역, 준공업지역 : 4배",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다.\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 <개정 2023. 12. 8.>\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 <개정 2023. 12. 8.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다.\n1. 법 제61조제3항제7호 및 제8호에 해당하는 경우\n2. 영 제86조제6항 각 호에 해당하는 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2011341",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
