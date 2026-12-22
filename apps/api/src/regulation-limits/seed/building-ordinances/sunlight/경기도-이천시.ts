import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 이천시",
    "ordinanceTitle": "이천시 건축 조례",
    "officialId": "2182859",
    "promulgationNo": "2421",
    "effectiveFrom": "2026-11-06",
    "article": "제55조제1항",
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
      "article": "제55조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제28조",
        "kind": "적용대상",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제54조제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "제28조(건축물의 대지가 지역ㆍ지구에 걸치는 경우의 일조 등의 확보를 위한 건축물의 높이 제한)\n법 제54조제4항에 따라 대지가 전용주거지역 및 일반주거지역에 걸치거나 접할 경우에는 제55조에서 정해진 일조 등의 확보를 위한 거리의 2분의 1 이상을 띄어야 한다. 다만, 대지가 미관지구에 걸치는 경우에는 그러하지 아니하다.\n\n[본조신설 2013ㆍ8ㆍ7]",
        "note": "대지가 여러 지역·지구에 걸치는 경우의 적용 기준"
      },
      {
        "article": "제55조제6항",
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
        "sourceText": "⑥ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리가 2미터 이상의 다세대주택인 경우에는 영 제86조제3항제1호를 적용하지 아니한다.〈신설 2008ㆍ6ㆍ12, 개정 2013ㆍ8ㆍ7, 2016ㆍ8ㆍ9〉",
        "note": null
      },
      {
        "article": "제55조제7항제1호",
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
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(凍) 이상의 건축물이 서로 마주보고 있는 공동주택의 경우에는 다음 각 호의 기준을 충족해야 한다.\n채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상이어야 한다.",
        "note": null
      },
      {
        "article": "제55조제7항제2호",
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
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호에 따라 같은 대지에 두 동(凍) 이상의 건축물이 서로 마주보고 있는 공동주택의 경우에는 다음 각 호의 기준을 충족해야 한다.\n제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상 띄어 건축하여야 한다.",
        "note": null
      },
      {
        "article": "제55조제8항",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역",
            "준주거지역",
            "준공업지역"
          ],
          "siteTypes": [
            "전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물"
          ]
        },
        "condition": {
          "all": [
            {
              "fact": "SITE_TYPE",
              "op": "EQ",
              "value": "전통시장 시장정비사업 공동주택을 갖춘 복합형 상가건축물"
            },
            {
              "fact": "ZONE",
              "op": "IN",
              "value": [
                "일반주거지역",
                "준주거지역",
                "준공업지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」제53조 및 같은 법 시행령 제31조제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에는 건축물 각 부분의 높이를 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접 대지경계선까지의 수평거리의 4배 이하로 하여야 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호의 하나와 같다.〈개정 2013ㆍ8ㆍ7, 단서삭제 2016ㆍ8ㆍ9, 개정 2023ㆍ12ㆍ22〉\n1. 삭제〈2013ㆍ8ㆍ7〉\n2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대해서는 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한정하여 법 제61조제1항부터 제3항까지를 적용하지 아니한다.〈개정 2009ㆍ7ㆍ31, 2013ㆍ8ㆍ7〉",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2182859",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
