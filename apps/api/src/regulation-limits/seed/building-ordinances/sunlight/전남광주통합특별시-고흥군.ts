import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 고흥군",
    "ordinanceTitle": "고흥군 건축 조례",
    "officialId": "2157707",
    "promulgationNo": "3256",
    "effectiveFrom": "2026-08-24",
    "article": "제40조제1항",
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
      "article": "제40조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "clauses": [
      {
        "article": "제40조제2항",
        "kind": "적용제외",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제86조제2항 제1호 각목의 규정에 의하여 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에(대지 사이에 도로가 있는 경우 양쪽 대지를 포함한다) 건축하는 건축물의 경우에는 그러하지 아니한다."
        },
        "effect": {
          "notApplied": [
            "정북일조이격"
          ]
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제2항 제1호 각목의 규정에 의하여 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에(대지 사이에 도로가 있는 경우 양쪽 대지를 포함한다) 건축하는 건축물의 경우에는 그러하지 아니한다. <개정 2020.12.24.>",
        "note": null
      },
      {
        "article": "제40조제4항",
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
        "sourceText": "④ 영 제86조제3항 단서규정에 의하여 다세대 주택인 경우에는 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 인접대지 경계선까지의 수평거리 2미터 이상으로 한다. <개정 2020.12.24.>",
        "note": null
      },
      {
        "article": "제40조제5항",
        "kind": "한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조"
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
        "sourceText": "영 제86조 제3항 제2호 가목에 따라 공동주택의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분높이의 1배(도시형 생활주택 포함) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제40조제6항",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조"
        ],
        "scope": null,
        "condition": {
          "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/1",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제86조 제3항 제2호 나목에 따라 공동주택의 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택 포함) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제40조제7항",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」제53조 및 같은 법 시행령 제31조 제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하로 한다.",
        "note": null
      },
      {
        "article": "제40조제8항",
        "kind": "미구조화",
        "metric": "정북일조이격",
        "delegatedBy": [
          "건축법 제61조제1항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "⑧ 대지 상호간에 건축을 동의한 경우에는 제40조제2항의 규정에 의한 상호간에 건축하는 건축물로 본다. <개정 2014.12.30.>",
        "note": "내용의 종류를 가리지 못함. 원문을 확인해야 함"
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다.\n1. 삭제 <2014.12.30.>\n2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 <개정 2014.12.30., 2023.12.27.>\n3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 <개정 2014.12.30., 2023.12.27.>\n③ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느하나에 해당하는 경우에는 제1항 및 제2항의 규정을 적용하지 아니할 수 있다. <개정 2009.1.9.>\n1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우\n3. 담장과 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2157707",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
