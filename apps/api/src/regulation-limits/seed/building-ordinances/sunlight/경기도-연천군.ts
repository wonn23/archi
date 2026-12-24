import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 연천군",
    "ordinanceTitle": "연천군 건축조례",
    "officialId": "2179801",
    "promulgationNo": "4150",
    "effectiveFrom": "2026-10-26",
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
    "exemption": {
      "article": "제31조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제31조제2항",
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
        "sourceText": "② 영 제86조제3항 단서에 따라 다세대주택을 건축하는 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리는 2미터 이상으로 한다.〈신설 2009. 12. 29, 개정 2021. 9. 16〉",
        "note": null
      },
      {
        "article": "제31조제3항",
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
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주 보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.5배)이상 띄어야 한다.",
        "note": null
      },
      {
        "article": "제31조제4항",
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
        "sourceText": "영 제86조제3항제2호나목에 따라 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상 띄어야 한다.",
        "note": null
      },
      {
        "article": "제31조제6항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제86조제2항제1호라목에서 허가권자가 도시미관 향상을 위하여 허가권자가 지정한 구역이란 「국토의 계획 및 이용에 관한 법률」 제51조에 따른 지구단위계획구역, 법 제77조의2제1항에 따른 특별가로구역, 그 밖에 관계법령에 따라 군수가 도시미관 향상을 위하여 지정ㆍ공고한 구역을 말한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "⑥ 영 제86조제2항제1호라목에서 허가권자가 도시미관 향상을 위하여 허가권자가 지정한 구역이란 「국토의 계획 및 이용에 관한 법률」 제51조에 따른 지구단위계획구역, 법 제77조의2제1항에 따른 특별가로구역, 그 밖에 관계법령에 따라 군수가 도시미관 향상을 위하여 지정ㆍ공고한 구역을 말한다.〈신설 2015. 10. 13, 개정 2021. 9. 16, 2023. 7. 13〉",
        "note": null
      },
      {
        "article": "제31조의2",
        "kind": "적용대상",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제54조제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "법 제54조제4항에 따라 건축물의 대지가 3 이상의 지역ㆍ지구에 걸치고 각 지역의 면적이 대지면적의 2분의 1에 미달하는 경우에는 각 해당 지역에 관한 규정을 적용한다.\n\n[본조신설 2015. 10. 13]",
        "note": "대지가 여러 지역·지구에 걸치는 경우의 적용 기준"
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.〈개정 2013. 11. 4, 단서삭제 2015. 10. 13, 개정 2021. 9. 16, 2024. 5. 2〉\n1. 삭제〈2013. 11. 4〉\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 2층 이하로 높이가 8미터 이하인 건축물에 대하여는 제1항을 적용하지 아니한다.〈개정 2009. 12. 29, 2021. 9. 16〉",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179801",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
