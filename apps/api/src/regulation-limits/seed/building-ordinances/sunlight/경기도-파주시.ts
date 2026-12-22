import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 파주시",
    "ordinanceTitle": "파주시 건축 조례",
    "officialId": "2022817",
    "promulgationNo": "2205",
    "effectiveFrom": "2025-03-20",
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
      "article": "제31조제2항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로·공원·광장·하천·철도 등 건축이 금지된 공터에 접하는 대지인 경우",
        "정북방향으로 접하고 있는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [
      {
        "article": "제31조제3항",
        "kind": "위임",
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
        "effect": null,
        "obligation": "필수",
        "sourceText": "③ 법 제61조제2항 및 영 제86조제3항에 따라 공동주택 중 다세대주택인 경우에는 제28조에 따른다. <신설 2007. 12. 28., 2009. 6. 30., 2013. 5. 14., 2016. 7. 18.>",
        "note": "거리를 이 조례의 다른 조·별표로 정함"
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
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배 이상 띄어야 한다. 다만, 「주택법 시행령」 제3조에 따른 도시형 생활주택은 0.5배 이상으로 한다.",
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
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "1/2",
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목의 경우에는 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다.",
        "note": null
      },
      {
        "article": "제32조",
        "kind": "미구조화",
        "metric": "채광높이비율",
        "delegatedBy": [
          "건축법 제61조제2항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」 제53조에 따라 주거지역 및 공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에는 「건축법」 제61조제2항에도 불구하고 건축물의 각 부분의 높이는 주변의 경관·미관·일조·채광 및 통풍을 고려하여 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 3배 이하의 높이로 완화하여 건축할 수 있다. <개정 2009. 6. 30., 2013. 5. 14.>",
        "note": "용도지역별 배수를 하나로 읽지 못함. 원문을 확인해야 함"
      }
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2008. 3. 28., 2009. 6. 30., 2012. 7. 31., 2013. 5. 14., 2016. 7. 18., 2024. 4. 2.>\n1. 삭제 <2013. 5. 14.>\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n② 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 않는다. <개정 2009. 6. 30., 2012. 7. 31.>\n1. 정북방향으로 도로·공원·광장·하천·철도 등 건축이 금지된 공터에 접하는 대지인 경우\n2. 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2022817",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
