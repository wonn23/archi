import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 시흥시",
    "ordinanceTitle": "시흥시 건축 조례",
    "officialId": "2196147",
    "promulgationNo": "2661",
    "effectiveFrom": "2026-12-17",
    "article": "제31조제1항",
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
      "article": "제31조제7항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제31조제3항",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역",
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
                "일반주거지역",
                "준주거지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "3/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조 규정 및 같은 법 시행령 제31조 규정에 의거 일반주거지역 및 준주거지역에 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에 건축물의 각부분의 높이는 그 부분의 채광을 위한 창문 등이 향하는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 3배 이하",
        "note": null
      },
      {
        "article": "제31조제5항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항",
          "건축법 시행령 제86조제2항"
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
        "sourceText": "⑤ 영 제86조제3항 단서 규정에 의하여 다세대주택의 경우에는 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리 1미터 이상일 경우에는 영 제86조제2항제1호를 적용하지 않는다.〈신설 2007. 8. 1, 개정 2008. 6. 10, 2015. 12. 8, 2024. 2. 8.〉",
        "note": null
      },
      {
        "article": "제31조제6항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축해야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배(도시형 생활주택의 경우에는 0.5배)이상",
        "note": null
      },
      {
        "article": "제31조제6항제2호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축해야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.5배)이상",
        "note": null
      },
      {
        "article": "제31조제8항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호의 규정에 의하여 높이에 산입하지 아니하는 부분의 경우에는 제1항 및 제2항을 적용하지 않는다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "⑧ 담장과 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호의 규정에 의하여 높이에 산입하지 아니하는 부분의 경우에는 제1항 및 제2항을 적용하지 않는다.〈개정 2008. 6. 10, 2024. 2. 8.〉",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상 띄어 건축해야 한다.〈개정 2008. 6. 10, 2013. 7. 26, 2024. 2. 8.〉\n1. 삭제〈2013. 7. 26〉\n2. 높이 10미터 이하인 부분: 인접 대지경계선부터 1.5미터 이상 <개정 2024. 4. 9, 2026. 12. 17.>\n3. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상  <개정 2024. 4. 9, 2026. 12. 17.>\n4. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026. 12. 17.>\n⑦ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북방향(정남방향으로 적용토록 한 지역의 경우에는 정남방향)으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한하여 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는다.〈개정 2008. 6. 10, 개정 2024. 2. 8.〉",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196147",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
