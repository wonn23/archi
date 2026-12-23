import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 해남군",
    "ordinanceTitle": "해남군 건축 조례",
    "officialId": "2049521",
    "promulgationNo": "3401",
    "effectiveFrom": "2025-07-01",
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
      "article": "제26조제6항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "주건축물과 별동이며 1층의 부속건축물로서 바닥면적이 10제곱미터 이하인 것",
        "높이가 3미터 이하인 담장과 대문",
        "1999년 5월 9일 이전에 지어진 건축물"
      ]
    },
    "clauses": [
      {
        "article": "제26조제2항",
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
        "sourceText": "② 영 제86조제3항 단서에 따라 채광을 위한 창문(발코니 포함) 등이 있는 벽면에서 직각방향으로 인접 대지 경계선까지의 수평거리가 2미터 이상인 다세대주택은 영 제86조제3항제1호를 적용하지 아니한다. <개정 2020. 4. 16.>",
        "note": null
      },
      {
        "article": "제26조제3항",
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
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1.0배(도시형 생활주택의 경우에는 0.5배) 거리 이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제26조제4항",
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
        "sourceText": "제3항에도 불구하고 영 제86조제3항제2호나목에 따라 서로 마주 보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주 보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 거리 이상 띄어 건축하여야 한다. ,",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 건축물의 각 부분을 정북방향의 인접대지 경계선으로부터 띄어야 할 거리는 다음 각 호와 같다. <개정 2014. 7.31> <개정 2025. 7. 1.>\n1. <삭제 2014. 7.31>\n2. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상 <개정 2014. 7.31> <개정 2023. 12. 15.>\n3. 높이 10미터를 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014. 7.31> <개정 2023. 12. 15.>\n⑥ 법 제61조제4항의 규정에 따라 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는다. <신설 2023. 4. 17.>\n1. 주건축물과 별동이며 1층의 부속건축물로서 바닥면적이 10제곱미터 이하인 것\n2. 높이가 3미터 이하인 담장과 대문\n3. 1999년 5월 9일 이전에 지어진 건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2049521",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
