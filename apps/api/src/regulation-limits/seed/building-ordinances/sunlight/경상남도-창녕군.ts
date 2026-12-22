import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 창녕군",
    "ordinanceTitle": "창녕군 건축 조례",
    "officialId": "2093825",
    "promulgationNo": "2914",
    "effectiveFrom": "2025-12-18",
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
      "article": "제38조제3항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "높이 4미터 이하인 담장",
        "1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 50제곱미터 미만으로서 북측 방향으로 채광창이 없는 경우에 한한다.)",
        "영 제119조제1항제5호에 따른 건축물 높이에 산입되지 아니하는 부분"
      ]
    },
    "clauses": [
      {
        "article": "제38조제4항",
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
        "sourceText": "④ 영 제86조제3항 단서에 따라 다세대주택의 경우에는 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리의 2미터 이상일 경우 영 제86조제3항제1호를 적용하지 아니한다.<개정 2022.8.11.>",
        "note": null
      },
      {
        "article": "제38조제5항",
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
        "sourceText": "영 제86조제3항제2호가목에 따른 거리는 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 하며, 영 제86조제3항제2호나목에 따른 거리는 0.8배(도시형 생활주택의 경우에는 0.4배) 이상이고, 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제38조제5항 후단",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에 따른 거리는 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 하며, 영 제86조제3항제2호나목에 따른 거리는 0.8배(도시형 생활주택의 경우에는 0.4배) 이상이고, 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2006. 12. 7., 2014.2.12., 2024. 6.13.>\n1. 삭제<2014. 2. 12.>\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n③ 법 제61조제4항에 따라 다음 각 호 어느 하나에 대하여는 제1항의 규정을 적용하지 아니한다.<신설 2006. 12. 7.>\n1. 높이 4미터 이하인 담장\n2. 1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 50제곱미터 미만으로서 북측 방향으로 채광창이 없는 경우에 한한다.)\n3. 영 제119조제1항제5호에 따른 건축물 높이에 산입되지 아니하는 부분",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2093825",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
