import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "대구광역시 군위군",
    "ordinanceTitle": "대구광역시 군위군 건축 조례",
    "officialId": "2117707",
    "promulgationNo": "2349",
    "effectiveFrom": "2026-03-30",
    "article": "제32조제1항",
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
      "article": "제32조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제32조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 건축물의 미관향상을 위하여 너비 20미터 이상의 도로(자동차ㆍ 보행자ㆍ자전거 전용도로를 포함한다)에 접한 대지(도로와 대지 사이에 도시계획시설인 완충녹지가 있는 경우에 그 대지를 포함한다) 상호 간에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 건축물의 미관향상을 위하여 너비 20미터 이상의 도로(자동차ㆍ 보행자ㆍ자전거 전용도로를 포함한다)에 접한 대지(도로와 대지 사이에 도시계획시설인 완충녹지가 있는 경우에 그 대지를 포함한다) 상호 간에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제32조제2항",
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
        "sourceText": "② 법 제61조제2항 및 영 제86조제3항에 따라 다세대주택의 경우에는 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상이어야 한다. <개정 2023. 12. 28.>",
        "note": null
      },
      {
        "article": "제32조제4항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분의 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지(冬至)를 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조(日照)를 확보할 수 있는 거리 이상으로 할 수 있다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.5배(도시형 생활주택의 경우에는 0.25배)이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제32조제4항제2호",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분의 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다. 다만, 그 대지의 모든 세대가 동지(冬至)를 기준으로 9시에서 15시 사이에 2시간 이상을 계속하여 일조(日照)를 확보할 수 있는 거리 이상으로 할 수 있다.\n제1호에도 불구하고 서로 마주보는 건축물 중에서 남쪽 방향(마주보는 두 동의 축이 남동에서 남서방향인 경우만 해당한다)의 건축물 높이가 낮고, 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 남쪽을 향하는 경우에는 높은 건축물 각 부분의 높이의 0.4배(도시형 생활주택의 경우에는 0.2배)이상, 낮은 건축물의 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배)이상 띄어 건축하여야 한다.",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄어 건축하여야 한다. 다만, 건축물의 미관향상을 위하여 너비 20미터 이상의 도로(자동차ㆍ 보행자ㆍ자전거 전용도로를 포함한다)에 접한 대지(도로와 대지 사이에 도시계획시설인 완충녹지가 있는 경우에 그 대지를 포함한다) 상호 간에는 그러하지 아니하다. <개정 2015. 12. 4., 2023. 12. 28.>\n1. 삭제 <2015.12.4.>\n2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로서 대지의 정북방향으로 건축이 금지된 공지가 접한 경우에는 제1항 및 제2항의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2117707",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
