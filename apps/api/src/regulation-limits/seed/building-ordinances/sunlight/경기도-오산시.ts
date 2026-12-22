import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 오산시",
    "ordinanceTitle": "오산시 건축 조례",
    "officialId": "2189109",
    "promulgationNo": "2398",
    "effectiveFrom": "2026-11-19",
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
    "exemption": null,
    "clauses": [
      {
        "article": "제35조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 2미터 이상인 다세대주택은 영 제86조제3항제1호를 적용하지 아니한다.〈개정 2016. 4. 18〉",
        "note": null
      },
      {
        "article": "제35조제4항제1호",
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
          "urbanHousingHeightRatio": "2/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분의 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1.0배 이상. 다만, 「도시 및 주거환경정비법」 제2조에 따른 정비사업, 「주택법」 제2조에 따른 공동주택 리모델링은 0.8배 이상, 도시형생활주택의 경우에는 0.4배 이상으로 한다.",
        "note": null
      },
      {
        "article": "제35조제4항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」 제2조에 따른 정비사업, 「주택법」 제2조에 따른 공동주택 리모델링"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분의 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1.0배 이상. 다만, 「도시 및 주거환경정비법」 제2조에 따른 정비사업, 「주택법」 제2조에 따른 공동주택 리모델링은 0.8배 이상, 도시형생활주택의 경우에는 0.4배 이상으로 한다.",
        "note": null
      },
      {
        "article": "제35조제4항제2호",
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
          "urbanHousingHeightRatio": "2/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분의 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당된다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형생활주택의 경우에는 0.4배) 이상",
        "note": null
      },
      {
        "article": "제35조제6항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접대지경계선까지의 수평거리를 기준으로 다음 각 호와 같이 정한다.\n일반주거지역 : 수평거리의 3배 이하",
        "note": null
      },
      {
        "article": "제35조제6항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접대지경계선까지의 수평거리를 기준으로 다음 각 호와 같이 정한다.\n준주거지역, 준공업지역 : 수평거리의 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다.〈개정 2013. 6. 17, 2023. 12. 22〉\n1. 삭제〈2013. 6. 17〉\n2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 건축물은 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189109",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 호의 높이 구간이 '부분'이 아니라 '건축물은'으로 쓰여 있다"
  }
})
