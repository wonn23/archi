import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 당진시",
    "ordinanceTitle": "당진시 건축 조례",
    "officialId": "2193641",
    "promulgationNo": "1537",
    "effectiveFrom": "2026-12-10",
    "article": "제39조제1항",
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
        "heightToM": "17",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "5"
        }
      },
      {
        "heightFromM": "17",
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
        "article": "제39조제3항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": {
          "manual": "담장과 연면적 10제곱미터 이하인 부속건축물에 대하여는 제1항을 적용하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "③ 담장과 연면적 10제곱미터 이하인 부속건축물에 대하여는 제1항을 적용하지 아니한다. <개정 2015.08.07.>",
        "note": null
      },
      {
        "article": "제39조제4항",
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
        "sourceText": "④ 영 제86조제3항 단서에 따라 다세대주택의 경우 영 제86조제3항제1호의 규정에불구하고 채광을 위한 창문 등이 있는 벽면(발코니를 포함한다)에서 직각방향으로 인접대지 경계선까지의 수평거리는 2.5미터 이상으로 한다. <개정 2021.10.29.>",
        "note": null
      },
      {
        "article": "제39조제5항",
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
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에는 채광을 위한 창문 등이 있는 벽면(발코니를 포함한다)으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활 주택의 경우에는 0.8배) 거리 이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제39조제6항",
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
          "heightRatio": "9/10",
          "urbanHousingHeightRatio": "3/5",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "제5항에도 불구하고 영 제86조제3항제2호나목에 따라 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부 방향이 낮은 건축물을 향하는 경우에는 낮은 건축물 각 부분의 높이의 0.9배(도시형 생활주택의 경우에는 0.6배)거리 이상 띄어 건축하여야 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 「건축법」 제61조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2021.10.29.> <개정 2026.12.10.>\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터이상 <개정 2013.12.31> <개정 2024.2.15.>\n2. 높이 10미터 초과 17미터 이하인 부분: 인접대지경계선으로부터 5미터 이상 <개정 2013.12.31> <개정 2024.2.15.> <개정 2026.12.10.>\n3. 높이 17미터 초과인 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026.12.10.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193641",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
