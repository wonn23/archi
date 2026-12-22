import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 화순군",
    "ordinanceTitle": "화순군 건축 조례",
    "officialId": "2110423",
    "promulgationNo": "3244",
    "effectiveFrom": "2026-02-19",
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
    "exemption": null,
    "clauses": [
      {
        "article": "제31조제1항 단서",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제119조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "다만, 담장·연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분의 경우에는 그렇지 않다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 담장·연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분의 경우에는 그렇지 않다.",
        "note": null
      },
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
        "sourceText": "③ 영 제86조제3항 단서에 따른 다세대 주택의 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 이격거리는 2.5미터 이상으로 한다.<신설 2012.12.18., 개정 2014.9.24., 2016.3.21.>",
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
          "urbanHousingHeightRatio": "1/1",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에 따라 공동주택의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분높이의 1배(도시형 생활주택 포함) 이상으로 한다.",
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
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목에 따라 공동주택의 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.8배(도시형 생활주택 포함) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제31조제6항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "any": [
            {
              "manual": "단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한정한다)"
            },
            {
              "manual": "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문"
            }
          ]
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "⑥ 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는 건축물은 다음 각 호와 같다.<신설 2012.12.18., 개정 2014.9.24.>\n1. 단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한정한다)\n2. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축해야 한다. 다만, 담장·연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분의 경우에는 그렇지 않다.<개정 2014.9.24., 2024.7.2.>\n1. 삭 제<2014.9.24.>\n2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2110423",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
