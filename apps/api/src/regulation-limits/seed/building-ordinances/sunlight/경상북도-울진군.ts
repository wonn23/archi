import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 울진군",
    "ordinanceTitle": "울진군 건축조례",
    "officialId": "2188599",
    "promulgationNo": "2808",
    "effectiveFrom": "2026-11-19",
    "article": "제26조제1항",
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
      "article": "제26조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제26조제2항",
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
        "sourceText": "② 영 제86조제3항의 단서 규정에 의거 다세대주택인 경우 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지 수평거리 2미터 이상으로 한다.<개정 2014.12.31, 2016.12.26.>\n1. 삭제 <2014.12.31>",
        "note": null
      },
      {
        "article": "제26조제3항제1호가목",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "채광창이 없는 벽면과 측벽이 마주보는 경우"
        },
        "effect": {
          "minDistanceM": "8"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호의 규정에 의하여 동일한 대지안에서 2동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)의 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상 띄어서 건축하여야 한다. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배)이상. 다만, 다음 각 목의 어느 하나에 해당하는 경우에는 그러하지 아니한다.\n측벽과 직각방향으로 마주보고 있는 벽면에 채광창이 겹치지 않고, 수평거리가 8미터 이상 이격되어 있는 경우",
        "note": null
      },
      {
        "article": "제26조제3항제1호나목",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호의 규정에 의하여 동일한 대지안에서 2동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)의 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상 띄어서 건축하여야 한다. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배)이상. 다만, 다음 각 목의 어느 하나에 해당하는 경우에는 그러하지 아니한다.\n서로 마주보는 건축물 중 남쪽방향(마주보는 두 동의 축이 남동에서 남서방향인 경우만 해당한다)의 건축물이 낮고 주개구부(거실과 침실이 있는 부분의 개구부를 말한다) 방향이 남쪽방향을 향하는 경우에는 건축물사이의 수평거리가 높은 건축물의 높이의 0.8배(도시형 생활주택의 경우에는 0.4배) 이상. 이 경우 낮은 건축물의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상일 것.",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제26조제3항제2호",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "채광창이 없는 벽면과 측벽이 마주보는 경우"
        },
        "effect": {
          "minDistanceM": "8"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호의 규정에 의하여 동일한 대지안에서 2동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)의 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상 띄어서 건축하여야 한다.\n채광창이 없는 벽면과 측벽이 마주보는 경우에는 8미터 이상",
        "note": null
      },
      {
        "article": "제26조제3항제3호",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "측벽과 측벽이 마주보는 경우"
        },
        "effect": {
          "minDistanceM": "4"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호의 규정에 의하여 동일한 대지안에서 2동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)의 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상 띄어서 건축하여야 한다.\n측벽과 측벽이 마주보는 경우에는 4미터 이상",
        "note": null
      },
      {
        "article": "제26조제4항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물에는 제1항부터 제3항까지의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "④ 담장과 연면적 10제곱미터 이하인 부속건축물에는 제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정, 2024. 9. 27.>",
        "note": null
      },
      {
        "article": "제26조제6항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 건축하는 공동주택을 갖춘 복합형 상가 건축물의 각 부분의 높이는 그 부분의 채광창 등이 있는 벽면으로부터 직각 방향으로 인접 대지 경계선까지의 수평거리를 다음 각 호와 같이 적용한다.\n일반주거지역: 3배 이하",
        "note": null
      },
      {
        "article": "제26조제6항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 건축하는 공동주택을 갖춘 복합형 상가 건축물의 각 부분의 높이는 그 부분의 채광창 등이 있는 벽면으로부터 직각 방향으로 인접 대지 경계선까지의 수평거리를 다음 각 호와 같이 적용한다.\n준주거지역: 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역과 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄워야 하는 거리는 다음 각 호와 같다. <개정 2014.12.31, 단서 삭제 2016.12.26.>\n1. 삭제 <2014.12.31>\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정, 2024. 9. 27.>\n3. 높이 10미터를 초과부분: 인접대지 경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정, 2024. 9. 27.>\n⑤ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물로서 분양을 위한 건축물이 아닌 단독주택에 한하여 정북방향으로 접하는 대지의 소유주와 합의한 경우에는 제1항부터 제3항까지의 규정을 적용하지 아니 할 수 있다. <개정, 2024. 9. 27.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188599",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
