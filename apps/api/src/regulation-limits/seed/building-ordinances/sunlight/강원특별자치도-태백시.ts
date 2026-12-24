import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 태백시",
    "ordinanceTitle": "태백시 건축 조례",
    "officialId": "2056769",
    "promulgationNo": "2256",
    "effectiveFrom": "2025-07-14",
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
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제31조제2항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로·하천·공원등 건축이 금지된 공지에 접하는 대지의 경우",
        "정북방향으로 접하는 대지소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하의 부속건축물"
      ]
    },
    "clauses": [
      {
        "article": "제31조제3항",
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
        "sourceText": "③ 영 제86조제3항 본문 단서의 규정에 따른 수평 거리는 2.5미터로 한다. <개정 2022. 12. 30.>",
        "note": null
      },
      {
        "article": "제31조제4항",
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
        "sourceText": "영 제86조제3항제2호가목에 따른 “건축조례로 정하는 거리”는 1.0배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제31조제5항",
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
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목에 따른 “건축조례로 정하는 거리”는 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북(正北) 방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2013.7.5., 2024. 12. 31.>\n1. <삭제 2013.7.5.>\n2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의1 이상\n② 법 제61조제4항 관련, 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당되는 경우에는 제1항의 규정을 적용하지 아니할 수 있다. <개정 2024. 12. 31.>\n1. 정북방향으로 도로·하천·공원등 건축이 금지된 공지에 접하는 대지의 경우\n2. 정북방향으로 접하는 대지소유자와 합의한 경우\n3. 담장과 연면적 10제곱미터 이하의 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2056769",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
