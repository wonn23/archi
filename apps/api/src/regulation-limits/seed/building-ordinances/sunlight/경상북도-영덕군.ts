import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 영덕군",
    "ordinanceTitle": "영덕군 건축 조례",
    "officialId": "2027583",
    "promulgationNo": "2417",
    "effectiveFrom": "2025-04-07",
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
      "article": "제26조제6항",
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
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항에 따라 다세대주택의 경우에는 제1항에 적합하여야 하는 외에 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리가 1미터 이상일 경우 영 제86조제3항제1호를 적용하지 아니한다.<개정 2018.4.12>",
        "note": null
      },
      {
        "article": "제26조제3항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광창 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형생활주택의 경우에는 0.5배) 이상",
        "note": null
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
          "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제26조제4항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물에 대해서 법 제61조 제1항부터 제3항까지의 규정을 적용하지 않는다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "④ 담장과 연면적 10제곱미터 이하인 부속건축물에 대해서 법 제61조 제1항부터 제3항까지의 규정을 적용하지 않는다. <개정 2023. 12. 29.>",
        "note": null
      },
      {
        "article": "제26조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조에 따라 다음의 용도지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형상가건물을 건축하는 경우에는 다음 각 호에서 정하는 높이 이하로 한다.\n일반주거지역: 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리의 3배 이하",
        "note": null
      },
      {
        "article": "제26조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조에 따라 다음의 용도지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형상가건물을 건축하는 경우에는 다음 각 호에서 정하는 높이 이하로 한다.\n준주거지역ㆍ준공업지역: 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리의 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따른 전용주거지역 또는 일반주거지역 안에서 일조권 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지 경계선으로부터 띄워야 하는 거리는 다음 각 호와 같다. <개정 2018.04.12., 2023. 12. 29.>\n1. 삭제 <2014.4.7>\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2014.4.7>\n3. 높이 10미터를 초과하는 부분: 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014.4.7>\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에는 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <신설 2025. 4. 7.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2027583",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
