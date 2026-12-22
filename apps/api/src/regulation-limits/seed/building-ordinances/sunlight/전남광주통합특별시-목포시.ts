import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 목포시",
    "ordinanceTitle": "목포시 건축 조례",
    "officialId": "2100691",
    "promulgationNo": "4010",
    "effectiveFrom": "2025-12-29",
    "article": "제33조제1항",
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
      "article": "제33조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한한다)",
        "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문"
      ]
    },
    "clauses": [
      {
        "article": "제28조의3",
        "kind": "적용대상",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제54조제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "법 제54조제4항에 따라 대지가 전용주거지역 및 일반주거지역에 걸치거나 인접한 대지의 경우에는 제33조에서 정하여진 일조 등의 확보를 위한 거리의 1/2 이상을 띄어야 한다. 다만, 대지가 경관지구에 걸치는 경우에는 예외로 한다.<신설 2014·12·29, 개정 2018.5.8.>",
        "note": "대지가 여러 지역·지구에 걸치는 경우의 적용 기준"
      },
      {
        "article": "제33조제3항",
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
          "minDistanceM": "2.5"
        },
        "obligation": "필수",
        "sourceText": "③ 영 제86조제3항 단서에 따른 다세대 주택의 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 이격거리는 2.5미터 이상으로 한다.<개정 2016·2·1>",
        "note": null
      },
      {
        "article": "제33조제4항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배 이상(도시형 생활주택의 경우에는 0.5배 이상)",
        "note": null
      },
      {
        "article": "제33조제4항제2호",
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물의 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제33조제6항",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역",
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
                "일반주거지역",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」제53조 및 같은 법 시행령 제31조 제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가 건물을 건축하는 경우에 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다.\n1. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의1\n⑤ 2층 이하로서 높이가 8미터 이하인 건축물에 대하여서는 법 제61조제1항부터 제3항까지를 적용하지 않는 건축물은 다음 각 호와 같다.\n1. 단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한한다)\n2. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2100691",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
