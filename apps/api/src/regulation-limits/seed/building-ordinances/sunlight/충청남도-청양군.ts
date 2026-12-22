import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 청양군",
    "ordinanceTitle": "청양군 건축 조례",
    "officialId": "2194795",
    "promulgationNo": "3019",
    "effectiveFrom": "2026-12-15",
    "article": "제38조제1항",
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
      "article": "제38조제5항",
      "maxFloors": null,
      "maxHeightM": "3",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제38조제3항",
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
        "sourceText": "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리가 2미터 이상인 다세대주택은 영 제86조제3항제1호를 적용하지 않는다. <개정 2016.12.13. 2017.12.15., 2022. 4. 15.>",
        "note": null
      },
      {
        "article": "제38조제4항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 건축물의 각 부분 사이의 거리를 다음 각 호의 거리 이상을 띄어서 건축하여야 한다.\n채광을 위한 창문 등이 있는 벽면으로 부터 직각방향으로 건축물 각 부분 높이의 0.5배(도시형 생활주택의 경우에는 0.25배)",
        "note": null
      },
      {
        "article": "제38조제4항제2호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에는 건축물의 각 부분 사이의 거리를 다음 각 호의 거리 이상을 띄어서 건축하여야 한다.\n영 제86조제3항제3호나목에서 “건축조례로 정하는 거리”는 0.5배(도시형 생활주택은 0.25배)로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다.<개정 2017.12.15., 2023. 12. 27., 2025. 4. 1.>\n1. 높이 10미터 이하인 부분 : 인접 대지 경계선으로부터 1.5미터 이상 <개정 2014. 4. 4.>\n2. 높이 10미터를 넘는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1 <개정 2014. 4. 4.>\n⑤ 법 제61조제4항에 따라 높이 3미터 이하로서 연면적 10제곱미터 이하인 부속건축물은 제1항을 적용하지 않는다.<개정 2017.12.15.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194795",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
