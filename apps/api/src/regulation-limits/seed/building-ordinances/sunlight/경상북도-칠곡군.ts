import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 칠곡군",
    "ordinanceTitle": "칠곡군 건축 조례",
    "officialId": "2110129",
    "promulgationNo": "2846",
    "effectiveFrom": "2026-02-13",
    "article": "제35조제1항",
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
      "article": "제35조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제35조제2항 단서",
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
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제35조제2항제1호",
        "kind": "한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "공동주택"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightToDistanceRatio": "2/1"
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항의 규정에 따라 공동주택의 경우에는 제1항의 규정에 적합하여야 하는 외에 다음 각 호의 규정에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.\n건축물(기숙사를 제외한다)의 각 부분의 높이는 그 부분으로부터 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지의 수평거리의 2배(근린상업지역 또는 준주거지역의 건축물은 4배) 이하로 할 것",
        "note": null
      },
      {
        "article": "제35조제2항제1호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "공동주택"
          ],
          "zones": [
            "근린상업지역",
            "준주거지역"
          ]
        },
        "condition": {
          "fact": "ZONE",
          "op": "IN",
          "value": [
            "근린상업지역",
            "준주거지역"
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항의 규정에 따라 공동주택의 경우에는 제1항의 규정에 적합하여야 하는 외에 다음 각 호의 규정에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다.\n건축물(기숙사를 제외한다)의 각 부분의 높이는 그 부분으로부터 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지의 수평거리의 2배(근린상업지역 또는 준주거지역의 건축물은 4배) 이하로 할 것",
        "note": null
      },
      {
        "article": "제35조제2항제2호가목",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항의 규정에 따라 공동주택의 경우에는 제1항의 규정에 적합하여야 하는 외에 다음 각 호의 규정에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다. 같은 대지에서 2동 이상의 건축물이 서로 마주보고 있는 경우(1동의 건축물 각부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축할 것\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상",
        "note": null
      },
      {
        "article": "제35조제2항제2호나목",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항의 규정에 따라 공동주택의 경우에는 제1항의 규정에 적합하여야 하는 외에 다음 각 호의 규정에 적합하게 건축하여야 한다. 다만, 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 제1호를 적용하지 아니한다. 같은 대지에서 2동 이상의 건축물이 서로 마주보고 있는 경우(1동의 건축물 각부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축할 것\n가목에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배)이상으로 한다.",
        "note": null
      },
      {
        "article": "제35조제3항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물에 대하여는 제1항 및 제2항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "③ 담장과 연면적 10제곱미터 이하인 부속건축물에 대하여는 제1항 및 제2항의 규정을 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제35조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은법 시행령 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지 수평거리는 다음 각 호와 같다.\n일반주거지역: 3배 이하",
        "note": null
      },
      {
        "article": "제35조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은법 시행령 제31조제1항의 규정에 따라 시장정비사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지 수평거리는 다음 각 호와 같다.\n준주거지역·준공업지역: 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 따라 전용주거지역 또는 일반주거지역 안에서 일조권 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <단서 삭제 2017.12.29.>\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2013.9.24, 2025.1.31.>\n2. <삭제 2013.9.24.>\n3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상 <개정 2013.9.24, 2025.1.31.>\n④ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물로 정북방향으로 접하는 대지소유자의 건축 동의가 있는 경우에는 제1항의 규정을 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2110129",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
