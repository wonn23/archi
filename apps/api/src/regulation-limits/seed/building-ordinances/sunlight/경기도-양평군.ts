import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 양평군",
    "ordinanceTitle": "양평군 건축 조례",
    "officialId": "2087063",
    "promulgationNo": "3208",
    "effectiveFrom": "2025-11-17",
    "article": "제28조제1항",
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
      "article": "제28조제2항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제28조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 2미터 이상의 다세대주택인 경우에는 영 제86조제3항제1호를 적용하지 아니한다. <신설 2009. 10. 16> <개정 2017. 9. 4., 2022. 11. 9.>",
        "note": null
      },
      {
        "article": "제28조제4항제1호",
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
          "urbanHousingHeightRatio": "3/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.6배) 이상",
        "note": null
      },
      {
        "article": "제28조제4항제2호",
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
          "urbanHousingHeightRatio": "3/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.6배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라서 전용주거지역이나 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북(正北) 방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2015. 6. 19., 2017. 9. 4., 2024. 3. 13.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상\n3. <삭제 2015. 6. 19>\n② 법 제61조제4항에 따라 정북방향으로 접하고 있는 건축물 및 대지의 소유자와 합의한 경우 2층 이하로써 높이가 8미터 이하인 건축물에 대하여는 제1항을 적용하지 아니한다. <개정 2008. 6. 19, 2014. 12. 29., 2022. 11. 9.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2087063",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
