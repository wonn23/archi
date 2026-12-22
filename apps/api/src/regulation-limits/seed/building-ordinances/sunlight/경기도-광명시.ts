import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 광명시",
    "ordinanceTitle": "광명시 건축 조례",
    "officialId": "2200043",
    "promulgationNo": "3473",
    "effectiveFrom": "2026-12-22",
    "article": "제36조제1항",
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
    "exemption": {
      "article": "제36조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제36조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제36조제2항",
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
        "sourceText": "② 영 제86조제3항 단서에 따른 다세대주택의 경우 영 제89조제3항제1호에도 불구하고 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지 경계선까지의 수평거리 1미터 이상으로 한다.",
        "note": null
      },
      {
        "article": "제36조제3항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주 보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업 및 「주택법」 제2조제25항에 따른 리모델링사업은 0.5배) 이상",
        "note": null
      },
      {
        "article": "제36조제3항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업 및 「주택법」 제2조제25항에 따른 리모델링사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주 보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업 및 「주택법」 제2조제25항에 따른 리모델링사업은 0.5배) 이상",
        "note": null
      },
      {
        "article": "제36조제3항제2호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주 보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」제2조에 따른 소규모주택정비사업 및 「주택법」제2조제25항에 따른 리모델링사업은 0.5배) 이상",
        "note": null
      },
      {
        "article": "제36조제3항제2호 예외1",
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
              "manual": "도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」제2조에 따른 소규모주택정비사업 및 「주택법」제2조제25항에 따른 리모델링사업"
            }
          ]
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": null,
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주 보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및 「빈집 및 소규모주택 정비에 관한 특례법」제2조에 따른 소규모주택정비사업 및 「주택법」제2조제25항에 따른 리모델링사업은 0.5배) 이상",
        "note": null
      },
      {
        "article": "제36조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」시행령 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접대지경계선까지의 수평거리의 다음 각 호 이하로 적용한다.\n일반주거지역 : 3배 이하",
        "note": null
      },
      {
        "article": "제36조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」시행령 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접대지경계선까지의 수평거리의 다음 각 호 이하로 적용한다.\n준주거지역, 준공업지역 : 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역과 일반주거지역안에서 건축하는 건축물은 일조 등의 확보를 위하여 정북방향(광명토지구획정리사업 지구내에 별표 2에서 정하는 대지에 건축하는 건축물은 정남방향)의 인접 대지경계선으로부터 다음 각 호에 정하는 거리 이상을 띄어 건축하여야 한다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.〈개정 2023. 12. 28, 2026. 12. 22〉\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상\n2. 높이 10미터 초과 17미터 이하인 부분 : 인접대지경계선으로부터 5미터 이상\n3. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로써 높이가 8미터 이하인 건축물에 대하여는 정북방향(건축조례에서 정남방향을 적용토록 한 지역의 경우에는 정남방향)으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한하여 제1항을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2200043",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
