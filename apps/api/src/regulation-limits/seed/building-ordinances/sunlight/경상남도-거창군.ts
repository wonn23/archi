import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 거창군",
    "ordinanceTitle": "거창군 건축 조례",
    "officialId": "2069885",
    "promulgationNo": "2980",
    "effectiveFrom": "2025-09-24",
    "article": "제41조제1항",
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
        "article": "제41조제2항",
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
        "sourceText": "② 영 제86조제3항 각 호 외의 부분 단서에서 “건축조례로 정하는 거리”란 2미터를 말한다.",
        "note": null
      },
      {
        "article": "제41조제3항",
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
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에서 “건축조례로 정하는 거리”란 건축물 각 부분 높이의 1.0배(도시형 생활주택의 경우에는 0.8배)에 해당하는 거리를 말한다.",
        "note": null
      },
      {
        "article": "제41조제4항",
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
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”란 낮은 건축물 각 부분의 높이의 1.0배(도시형 생활주택의 경우에는 0.8배)에 해당하는 거리를 말한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 각 호 외의 부분에서 “건축조례로 정하는 거리”란 다음 각 호를 말한다.(2023.12.27.)\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터(2023.12.27.)\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1(2023.12.27.)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2069885",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다"
  }
})
