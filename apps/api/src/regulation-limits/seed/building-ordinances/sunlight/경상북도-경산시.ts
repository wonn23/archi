import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 경산시",
    "ordinanceTitle": "경산시 건축 조례",
    "officialId": "2146311",
    "promulgationNo": "1671",
    "effectiveFrom": "2026-07-08",
    "article": "제27조제1항",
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
        "article": "제27조제2항제1호",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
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
        "sourceText": "법 제61조제2항 및 영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄워서 건축하여야 한다.\n채광을 위한 창문 등이 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배,「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제27조제2항제1호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업"
        },
        "effect": {
          "baseBuilding": "SELF",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄워서 건축하여야 한다.\n채광을 위한 창문 등이 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배,「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제27조제2항제2호",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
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
        "sourceText": "법 제61조제2항 및 영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄워서 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배,「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제27조제2항제2호 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 제61조제2항",
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "all": [
            {
              "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
            },
            {
              "manual": "「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업"
            }
          ]
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "법 제61조제2항 및 영 제86조제3항제2호가목 및 나목의 규정에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리를 띄워서 건축하여야 한다.\n제1호에도 불구하고 서로 마주보는 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)중 높은 건축물의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 낮은 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배,「도시 및 주거환경정비법」과「도시재정비 촉진을 위한 특별법」에 따른 경우, 그리고「빈집 및 소규모주택정비에 관한 특례법」의 소규모주택정비사업에는 0.8배) 이상",
        "note": null
      },
      {
        "article": "제27조제3항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속 건축물에 대해서는 제1항과 영 제86조의제2항의 규정을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "③ 담장과 연면적 10제곱미터 이하인 부속 건축물에 대해서는 제1항과 영 제86조의제2항의 규정을 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "제27조제5항",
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
          "minDistanceM": "2"
        },
        "obligation": "필수",
        "sourceText": "⑤ 법 제61조제2항 및 영 제86조제3항 단서에서“건축조례로 정하는 거리”란 2미터 이상으로 한다.<신설 2019.12.12.><개정 2022.12.30>",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "법 제61조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항의 규정에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축한 경우에는 법 제61조제1항에 따라 건축물의 각 부분을 정북방향으로 인접대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄어 건축하여야 한다.<개정 2024.5.17.>\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상<개정 2024.5.17.>\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정 2024.5.17.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2146311",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
