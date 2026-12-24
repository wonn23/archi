import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 양주시",
    "ordinanceTitle": "양주시 건축 조례",
    "officialId": "2126151",
    "promulgationNo": "1520",
    "effectiveFrom": "2026-04-27",
    "article": "제37조제1항",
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
      "article": "제37조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제37조제3항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제86조제2항제1호라목에 따라 도시미관 향상을 위하여 허가권자가 지정하는 구역이라 함은 너비 20미터 이상 도로에 접한 대지 상호(대지사이에 도로가 있는 양쪽 대지를 포함)간에 건축하는 경우"
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "③ 영 제86조제2항제1호라목에 따라 도시미관 향상을 위하여 허가권자가 지정하는 구역이라 함은 너비 20미터 이상 도로에 접한 대지 상호(대지사이에 도로가 있는 양쪽 대지를 포함)간에 건축하는 경우 <신설 2018. 5. 31., 개정 2026. 3. 30.>",
        "note": null
      },
      {
        "article": "제37조제5항",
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
        "sourceText": "⑤ 영 제86조제3항 단서에 따라 다세대 주택의 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접대지경계선까지의 수평거리는 1미터 이상으로 한다. <신설 2007. 10. 1., 개정 2013. 7. 29., 2018. 5. 31.>",
        "note": null
      },
      {
        "article": "제37조제6항제1호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따른 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      },
      {
        "article": "제37조제6항제2호",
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
        "sourceText": "영 제86조제3항제2호가목 및 나목에 따른 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는, 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2013. 7. 29., 2024. 3. 4.>\n1. 삭제 <2013. 7. 29.>\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대해 법 제61조제1항부터 제3항까지의 일조권 관련 규정을 적용하지 않을 수 있는 경우는 대지의 소유자가 정북방향으로 접하고 있는 대지의 소유자들과 합의한 경우로 한다. <개정 2009. 2. 9.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126151",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
