import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 삼척시",
    "ordinanceTitle": "삼척시 건축 조례",
    "officialId": "1964129",
    "promulgationNo": "1638",
    "effectiveFrom": "2024-08-23",
    "article": "제40조제1항",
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
      "article": "제40조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북 방향으로 접하는 대지 소유자와 합의한 경우",
        "담장과 연면적 10㎡ 이하인 부속건축물을 건축하는 경우"
      ]
    },
    "clauses": [
      {
        "article": "제40조제3항",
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
        "sourceText": "③ 영 제86조제3항 각 호 외의 부분 단서에 따른 다세대 주택의 경우 영 제86조제3항제1호의 규정에 불구하고 채광을 위한 창문(창 넓이가 세대당 0.5제곱미터 이상의 창을 말한다. 이하 “채광창”이라 한다) 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리는 2미터 이상으로 한다.<개정2019.6.5.>",
        "note": null
      },
      {
        "article": "제40조제4항",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에서 “건축조례로 정하는 거리”는 채광을 위한 벽면이 서로 마주보고 있을 경우 건축물 각 부분 높이의 0.8배(기타의 경우에는 0.5배 및 도시형 생활주택의 경우에는 0.25배) 이상으로 한다.",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제40조제5항",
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
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”는 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택의 경우에는 0.25배) 이상으로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선을부터 띄어 건축하여야 하는 거리는 다음 각 호와 같다. <개정 2023. 12. 15.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 다음 각 호의 건축물을 건축하는 경우에는 제1항의 규정을 적용하지 아니한다. <개정 2020.12.18.>\n1. 정북 방향으로 접하는 대지 소유자와 합의한 경우 <개정2019.6.5.>\n2. 담장과 연면적 10㎡ 이하인 부속건축물을 건축하는 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1964129",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
