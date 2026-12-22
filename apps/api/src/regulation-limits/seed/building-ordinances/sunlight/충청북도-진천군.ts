import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 진천군",
    "ordinanceTitle": "진천군 건축 조례",
    "officialId": "2199255",
    "promulgationNo": "3372",
    "effectiveFrom": "2026-12-21",
    "article": "제27조제1항",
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
      "article": "제27조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분"
      ]
    },
    "clauses": [
      {
        "article": "제27조제2항제1호",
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
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주하고 있는 경우 다음 각 호의 거리 이상을 띄어 건축해야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제27조제2항제2호",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주하고 있는 경우 다음 각 호의 거리 이상을 띄어 건축해야 한다.\n1호에도 불구하고 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시행 생활주택의 경우에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제27조제4항",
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
        "sourceText": "④ 영 제86조제3항 각 호 외의 부분에서 건축조례로 정하는 거리란 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리가 2미터 이상인 경우를 말한다. <개정 2022. 10. 4.>",
        "note": null
      },
      {
        "article": "제27조제5항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부문의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각 호와 같다.\n일반주거지역: 3배 이하",
        "note": null
      },
      {
        "article": "제27조제5항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가 건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부문의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각 호와 같다.\n준주거지역: 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축해야 한다. <개정 2015. 9. 30., 2022. 10. 4.>\n1. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상 <개정 2014. 7. 7., 2022. 10. 4., 2023. 12. 15.>\n\n[제2호에서 이동 <2026. 10. 21.>]\n2. 높이 10미터 초과 17미터 이하인 부분은 인접대지 경계선으로부터 5미터 이상 <신설 2026. 12. 21.>\n\n[종전 제2호는 제1호로 이동 <2026. 12. 21.>]\n3. 높이 17미터를 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014. 7. 7., 2022. 10. 4., 2023. 12. 15., 2026. 12. 21.>\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물 중 다음 각 호의 어느 하나에 해당하는 건축물에는 법 제61조 및 영 제86조의 높이 제한을 적용하지 않는다. <개정 2022. 10. 4.>\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우\n3. 담장과 연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분 <개정 2025.05.01.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199255",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
