import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 의령군",
    "ordinanceTitle": "의령군 건축 조례",
    "officialId": "1885041",
    "promulgationNo": "2639",
    "effectiveFrom": "2023-12-20",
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
      "article": "제34조제2항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "높이 3미터 이하인 담장",
        "1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 10제곱미터 이하로서 북측방향으로 채광창이 없는 경우로 한정한다)",
        "영 제119조제1항제5호에 따른 건축물의 높이에 산입되지 아니하는 부분",
        "정북방향으로 접하고 있는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제34조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. 다만, 영 제86조제2항에 해당하는 경우에는 그러하지 아니한다. ,"
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. 다만, 영 제86조제2항에 해당하는 경우에는 그러하지 아니한다. ,",
        "note": null
      },
      {
        "article": "제34조제3항",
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
        "sourceText": "③ 영 제86조제3항 본문 단서에 따라 다세대주택은 제1항 각 호의 어느 하나에 적합하고, 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리가 2미터 이상 띄어 건축하는 경우에는 영 제86조제3항제1호를 적용하지 아니한다. ＜개정 2016.12.21.＞",
        "note": null
      },
      {
        "article": "제34조제4항",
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
        "sourceText": "영 제86조제3항제2호가목에서 \"건축조례로 정하는 거리\"는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다. ＜개정 2016.12.21., 2020.12.16.＞",
        "note": null
      },
      {
        "article": "제34조제5항",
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
        "sourceText": "영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”는 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제86조제2항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. 다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. 다만, 영 제86조제2항에 해당하는 경우에는 그러하지 아니한다. <개정 2023.12.20.>, <단서신설 2023.12.20.>\n1. <삭제 2014.8.6.>\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터이상 <개정 2014.8.6., 2023.12.20.>\n3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상 <개정 2014.8.6., 2023.12.20.>\n② 법 제61조제4항에 따라 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다.\n1. 높이 3미터 이하인 담장\n2. 1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 10제곱미터 이하로서 북측방향으로 채광창이 없는 경우로 한정한다) <개정 2020.12.16.>\n3. 영 제119조제1항제5호에 따른 건축물의 높이에 산입되지 아니하는 부분\n4. 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 <개정 2014.8.6.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1885041",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
