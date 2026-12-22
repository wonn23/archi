import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 고령군",
    "ordinanceTitle": "고령군 건축 조례",
    "officialId": "1901319",
    "promulgationNo": "2483",
    "effectiveFrom": "2023-12-31",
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
      "article": "제26조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제26조제4항",
        "kind": "미구조화",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "④ 영 제86조제3항 단서의 규정에 의거 다세대주택은 채광을 위한 창문등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리가 2미터 이상으로서 건축물의 각 부분 높이의 1/6 이상인 경우를 말한다.<개정 2010. 12. 17><개정 2015.12.29>",
        "note": "거리를 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제26조제5항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 건축물(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다) 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형생활주택 경우 0.5배)이상",
        "note": null
      },
      {
        "article": "제26조제5항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 건축물(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다) 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계 방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배)이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. <개정 2006.3.24, 2010.12. 17, 2013.7.31>\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상<개정 2023.12.31.>\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상<개정 2023.12.31.>\n③ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 2층이하로서 높이가 8미터 이하인 건축물에 대하여는 제1항 내지 제3항의 규정을 적용하지 아니한다. <개정 2006.3.24><개정 2010. 12. 17>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1901319",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
