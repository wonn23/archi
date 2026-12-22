import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 임실군",
    "ordinanceTitle": "임실군 건축 조례",
    "officialId": "2006069",
    "promulgationNo": "2814",
    "effectiveFrom": "2024-12-31",
    "article": "제30조제1항",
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
      "article": "제30조제2항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "공동주택의 부속건축 또는 부대복리시설인 건축물로서 그 높이가 다른 건축물의 외벽까지의 수평거리 이하인 경우",
        "정북방향으로 도로, 공원, 광장, 하천, 철도 등 건축이 금지된 공지에 접하는 대지인 경우"
      ]
    },
    "clauses": [
      {
        "article": "제30조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 건축물의 미관향상을 위하여 너비 20미터이상의 도로(자동차전용도로를 포함한다)에 접한 대지 상호간(대지 사이에 도로가 있는 양쪽 대지를 포함한다)에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 건축물의 미관향상을 위하여 너비 20미터이상의 도로(자동차전용도로를 포함한다)에 접한 대지 상호간(대지 사이에 도로가 있는 양쪽 대지를 포함한다)에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제30조제3항",
        "kind": "적용대상",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제54조제4항",
          "건축법 제54조제1항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "③ 법 제54조제4항에 따라 법 제54조제1항에도 불구하고 건축 하고자 하는 건축물의 대지가 상업지역과 걸치는 경우에는 일조 등의 확보를 위한 건축물의 높이제한은 제1항을 적용한다.  다만, 상업지역안에서 건축물을 배치하여 건축하는 경우에는 그러하지 아니한다. <신설 2014.12.31>",
        "note": "대지가 여러 지역·지구에 걸치는 경우의 적용 기준"
      },
      {
        "article": "제30조제4항",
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
        "sourceText": "④ 영 제86조제3항 단서에 따라 다세대주택의 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리는 2미터 이상으로 한다.<신설 2014.12.31> <2022.4.15.>",
        "note": null
      },
      {
        "article": "제30조제5항제1호",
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
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 같은 대지에서 2동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n채광을 위한 창문등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.5배(도시형생활주택의 경우에는 0.25배) 이상",
        "note": null
      },
      {
        "article": "제30조제5항제2호",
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
          "heightRatio": "1/2",
          "urbanHousingHeightRatio": "1/4",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호 가목 및 나목에 따라 같은 대지에서 2동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄어서 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 건축물의 미관향상을 위하여 너비 20미터이상의 도로(자동차전용도로를 포함한다)에 접한 대지 상호간(대지 사이에 도로가 있는 양쪽 대지를 포함한다)에는 그러하지 아니하다.<개정 2011.03.31>\n1. 높이 10미터 이하인 부분은 인접대지경계선으로부터 1.5미터 이상 <개정 2013. 7. 10., 2024. 11. 13.>\n2. 높이 10미터를 초과하는 부분은 인접대지경계선으로부터 당해 건축물의 각 부분의 높이의 2분의1 이상 <개정 2013. 7. 10., 2024. 11. 13.>\n② 법 제61조제4항의 규정에서 “해당 지방자치단체의 조례가 정하는 바”라 함은 다음 각 호의 어느 하나에 해당하는 경우를 말한다.<개정 2011.03.31> <2022.4.15.>\n1. 정북방향으로 접하는 대지의 소유자와 합의한 경우\n2. 공동주택의 부속건축 또는 부대복리시설인 건축물로서 그 높이가 다른 건축물의 외벽까지의 수평거리 이하인 경우\n3. 정북방향으로 도로, 공원, 광장,  하천, 철도 등 건축이 금지된 공지에 접하는 대지인 경우<신설 2014.12.31>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2006069",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
