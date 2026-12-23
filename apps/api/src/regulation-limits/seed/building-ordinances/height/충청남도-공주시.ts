import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청남도 공주시",
    "ordinanceTitle": "공주시 도시계획 조례",
    "officialId": "2092049",
    "promulgationNo": "1929",
    "effectiveFrom": "2025-12-15",
    "clauses": [
      {
        "article": "제36조 단서",
        "kind": "적용제외",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": {
          "manual": "「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다."
        },
        "effect": {
          "notApplied": [
            "최고층수",
            "최고높이",
            "최저층수",
            "최저높이"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다.",
        "note": null
      },
      {
        "article": "제36조제1호",
        "kind": "한도",
        "metric": "최저층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "시가지경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "minFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 에서의 건축물의 높이는 다음 각 호와 같다. 다만, 「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다.\n시가지경관지구 : 3층 이상",
        "note": null
      },
      {
        "article": "제36조제2호",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "특화경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 에서의 건축물의 높이는 다음 각 호와 같다. 다만, 「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다.\n특화경관지구 : 3층이하(20미터 이상 도로에 연접한 경우는 5층 이하)",
        "note": null
      },
      {
        "article": "제36조제2호 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "특화경관지구"
          ]
        },
        "condition": {
          "fact": "ROAD_WIDTH_M",
          "op": "GTE",
          "value": "20"
        },
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 에서의 건축물의 높이는 다음 각 호와 같다. 다만, 「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다.\n특화경관지구 : 3층이하(20미터 이상 도로에 연접한 경우는 5층 이하)",
        "note": null
      },
      {
        "article": "제36조제3호",
        "kind": "한도",
        "metric": "최저층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "minFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 에서의 건축물의 높이는 다음 각 호와 같다. 다만, 「고도 보존 및 육성에 관한 특별법」 제10조제1항제1호에 따라 지구로 지정된 지역은 제외한다.\n자연경관지구 : 2층 이상",
        "note": null
      },
      {
        "article": "별표 4",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제3호"
        ],
        "scope": {
          "zones": [
            "제1종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "[별표 4] 제1종일반주거지역안에서 건축할 수 있는 건축물 (영 제71조제1항제3호 및 제30조제3호관련)\n4층 이하(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 4 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제3호"
        ],
        "scope": {
          "zones": [
            "제1종일반주거지역"
          ],
          "buildingUses": [
            "단지형연립주택",
            "단지형다세대주택"
          ]
        },
        "condition": {
          "manual": "「주택법 시행령」에 따른 단지형 연립주택 또는 단지형 다세대주택인 경우(필로티 주차장 층의 층수 제외는 원문 확인)"
        },
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "[별표 4] 제1종일반주거지역안에서 건축할 수 있는 건축물 (영 제71조제1항제3호 및 제30조제3호관련)\n4층 이하(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다.",
        "note": null
      }
    ]
  },
  {
    "jurisdiction": "충청남도 공주시",
    "ordinanceTitle": "공주시 건축 조례",
    "officialId": "2122877",
    "promulgationNo": "1957",
    "effectiveFrom": "2026-04-15",
    "clauses": [
      {
        "article": "제31조제2항제2호",
        "kind": "한도",
        "metric": "맞벽층수",
        "delegatedBy": [
          "건축법 시행령 제81조제4항"
        ],
        "scope": {
          "siteTypes": [
            "맞벽건축"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따라 맞벽으로 건축하려면 건축물의 용도, 층수 등은 다음 각 호의 기준에 맞아야 한다.\n독립된 구조로서 5층 이하일 것",
        "note": null
      },
      {
        "article": "제32조제3항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제1항 단서"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "③ 영 제82조제4항에 따라 가로구역의 최고높이를 완화하려면 다음 각 호의 사항을 고려하여야 한다.\n1. 도시관리계획 등의 토지이용계획\n2. 가로구역에 접하는 도로의 너비, 상·하수도 등 간선시설의 수용능력\n3. 도시의 미관·경관계획 및 장래 발전계획",
        "note": null
      }
    ]
  }
])
