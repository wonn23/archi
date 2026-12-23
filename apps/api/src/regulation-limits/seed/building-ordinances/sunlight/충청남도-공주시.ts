import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 공주시",
    "ordinanceTitle": "공주시 건축 조례",
    "officialId": "2122877",
    "promulgationNo": "1957",
    "effectiveFrom": "2026-04-15",
    "article": "제33조제1항",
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
      "article": "제33조제3항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "높이 3미터 이하로서 연면적 10제곱미터 이하인 부속 건축물",
        "인접 대지 소유주와 합의하여 건축하는 2층 이하로서 높이 8미터 이하인 건축물"
      ]
    },
    "clauses": [
      {
        "article": "제33조제4항",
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
        "sourceText": "영 제86조제3항제2호가목에서“건축조례로 정하는 거리”는 1배(도시형 생활주택은 0.8배)로 한다.",
        "note": null
      },
      {
        "article": "제33조제5항",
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
          "minDistanceM": null
        },
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호나목에서“건축조례로 정하는 거리”는 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택은 0.8배)로 한다.",
        "note": null
      },
      {
        "article": "제33조제6항",
        "kind": "위임",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제2항"
        ],
        "scope": {
          "buildingUses": [
            "다세대주택"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "⑥ 영 제86조제2항 단서에 따라 다세대주택의 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리는 별표 3 해당 기준과 같다.",
        "note": "거리를 이 조례의 다른 조·별표로 정함"
      },
      {
        "article": "제33조제7항제1호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 건축하는 공동주택을 갖춘 복합형상가 건축물의 각 부분의 높이는 그 부분의 채광창 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리를 다음 각 호와 같이 완화하여 적용한다.\n일반주거지역: 3배 이하",
        "note": null
      },
      {
        "article": "제33조제7항제2호",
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
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 건축하는 공동주택을 갖춘 복합형상가 건축물의 각 부분의 높이는 그 부분의 채광창 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리를 다음 각 호와 같이 완화하여 적용한다.\n준주거지역 및 준공업지역: 4배 이하",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하려면 건축물의 각 부분을 정북방향으로의 인접대지 경계선에서 다음 각 호에서 정하는 거리 이상 띄어야 한다.\n1. (삭 제)\n2. 높이 10미터 이하인 부분: 인접대지 경계선에서 1.5미터 (개정 2013.7.19.,2023.12.8.)\n3. 높이 10미터를 초과하는 부분: 인접대지 경계선에서 해당 건축물의 각 부분의 높이의 2분의 1 (개정 2013.7.19.,2023.12.8.)\n③ 법 제61조제4항에 따라 다음 각 호의 어느 하나에 해당하는 건축물은 제1항을 적용하지 아니한다. (개정 2014.7.1.)\n1. 높이 3미터 이하로서 연면적 10제곱미터 이하인 부속 건축물 (신설 2014.7.1.)\n2. 인접 대지 소유주와 합의하여 건축하는 2층 이하로서 높이 8미터 이하인 건축물  (신설 2014.7.1.)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2122877",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
