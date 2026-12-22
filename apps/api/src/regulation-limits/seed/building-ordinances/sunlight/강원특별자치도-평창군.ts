import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 평창군",
    "ordinanceTitle": "평창군 건축 조례",
    "officialId": "1983083",
    "promulgationNo": "2992",
    "effectiveFrom": "2024-11-08",
    "article": "제23조제1항",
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
      "article": "제23조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "담장과 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물",
        "정북방향(正北方向)으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제23조제2항",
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
          "minDistanceM": "1"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 각 호 외의 부분 단서에 따라 “건축조례로 정하는 거리”는 1미터로 한다. <개정 2015.12.31>",
        "note": null
      },
      {
        "article": "제23조제3항",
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
        "sourceText": "영 제86조제3항제2호가목에서 “건축조례로 정하는 거리”는 채광을 위한 창문 등이 있는 벽면으로부터 직각 방향으로 건축물 각 부분 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제23조제4항",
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
        "sourceText": "영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”는 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당)의 주된 개구부의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 0.5배(도시형 생활주택의 경우에는 0.25배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제23조제6항제1호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
            "일반주거지역"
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
                "일반주거지역"
              ]
            }
          ]
        },
        "effect": {
          "maxHeightToDistanceRatio": "3/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 건축되는 복합형 상가건축물의 높이 제한의 산정을 위한 배수기준은 다음 각 호와 같다.\n일반주거지역 : 3배 이하",
        "note": null
      },
      {
        "article": "제23조제6항제2호",
        "kind": "조건부한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항",
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조제1항"
        ],
        "scope": {
          "zones": [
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 건축되는 복합형 상가건축물의 높이 제한의 산정을 위한 배수기준은 다음 각 호와 같다.\n준주거지역, 준공업지역 : 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 법 제61조제1항 및 영 제86조제1항에 따라 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2015.12.31, 2022.9.30., 2024.04.05.>\n1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상<개정 2024.04.05>\n.2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정 2024.04.05>\n3. 삭제 <2015.12.31>\n⑤ 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하면 법 제61조제4항에 따라 같은 조 제1항부터 제3항까지의 규정을 적용하지 않을 수 있다. <신설 2015.12.31>\n1. 담장과 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물\n2. 정북방향(正北方向)으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우\n3. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1983083",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
