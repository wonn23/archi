import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 하남시",
    "ordinanceTitle": "하남시 건축 조례",
    "officialId": "2076419",
    "promulgationNo": "2464",
    "effectiveFrom": "2025-10-02",
    "article": "제34조제1항",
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
      "article": "제34조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제34조제2항",
        "kind": "미구조화",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항제1호에 따라 공동주택의 경우에는 제1항의 규정에 적합하여야 하는 외에 다음 각호에서 정하는 높이이하로 하여야 한다. 다만, 건축물의 높이가 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리의 5배 이하인 다세대 주택인 경우 제1호를 적용하지 아니한다. <개정 2017. 1. 6.>\n1. 건축물(기숙사를 제외한다)의 각 부분의 높이는 그 부분으로부터 채광을 위한 창문(창 넓이가 세대당 0.5제곱미터 이상의 창을 말한다. 이하 “채광창”이라 한다)등이 있는 벽면에서 직각 방향으로 인접대지 경계선까지의 수평거리의 2배(준주거지역안의 건축물은 4배)이하로 한다.\n2. 제1호의 규정에 불구하고 주거복합 건축물(주거용 면적과 다른 용도의 면적이 각각 연면적의 100분의 10이상 복합된 건축물에 한한다)을 건축하는 경우에 준주거 지역에서 주택의 각 부분의 높이는 그 부분으로부터 채광창 등이 향하는 방향으로의 인접대지 경계선까지 수평거리의 3배 이하로 한다.",
        "note": "거리를 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제34조제3항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물의 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다.\n두 동 이상의 건축물이 서로 마주보고 있는 경우 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우 0.5배 이상)이상으로 한다. 다만, 「도시 및 주거환경정비법」 제2조제2호에 의한 정비사업은 0.8배 이상으로 한다.",
        "note": null
      },
      {
        "article": "제34조제3항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」 제2조제2호에 의한 정비사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물의 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다.\n두 동 이상의 건축물이 서로 마주보고 있는 경우 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우 0.5배 이상)이상으로 한다. 다만, 「도시 및 주거환경정비법」 제2조제2호에 의한 정비사업은 0.8배 이상으로 한다.",
        "note": null
      },
      {
        "article": "제34조제3항제2호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물의 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제34조제4항",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "하나의 건축물 내에서 주개구부(거실과 주침실이 있는 부분의 개구부를 말한다. 이와 같다)와 주개구부 또는 주개구부와 부개구부(개구부가 없는 벽을 포함한다.)가 서로 마주보는 경우에는 각각 서로 마주보는 부분의 외벽으로부터 다른 편의 외벽까지의 수평거리에 상당하는 높이 이하",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제34조제5항",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "하나의 건축물 내에서 부개구부와 부개구부가 서로 마주보는 경우에는 마주보는 부분 사이의 2배의 거리와 측벽(개구부가 없는 벽면)폭중 작은 것에 상당하는 높이 이하",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북 방향의 인접대지 경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2013. 6. 3., 2015. 8. 7., 2024. 1. 11.>\n1. 삭제 <2013. 6. 3.>\n2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물 중 정북방향(정남방향으로 적용하도록 한 지역의 경우에는 정남방향)으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한정하여 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니할 수 있다. <신설 2015. 8. 7.>\n\n[제목개정 2013. 6. 3.]",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2076419",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
