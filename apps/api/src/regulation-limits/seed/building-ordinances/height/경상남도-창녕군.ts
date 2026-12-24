import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상남도 창녕군",
    "ordinanceTitle": "창녕군계획 조례",
    "officialId": "2093817",
    "promulgationNo": "2914",
    "effectiveFrom": "2025-12-18",
    "clauses": [
      {
        "article": "제32조제1호",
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
          "minFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구안에서의 건축물의 높이는 다음 각 호와 같다.\n시가지경관지구: 5층 이상",
        "note": null
      },
      {
        "article": "제32조제2호",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구",
            "특화경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구안에서의 건축물의 높이는 다음 각 호와 같다.\n자연경관지구, 특화경관지구: 3층 이하(20미터 이상 도로에 연접한 경우는 5층 이하)",
        "note": null
      },
      {
        "article": "제32조제2호 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서의 건축물의 높이는 다음 각 호와 같다.\n자연경관지구, 특화경관지구: 3층 이하(20미터 이상 도로에 연접한 경우는 5층 이하)",
        "note": null
      },
      {
        "article": "별표 3",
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제29조제3호 관련)\n※ 시행령 별표 4 제2호에 따라 이 조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 14",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제14호"
        ],
        "scope": {
          "zones": [
            "보전녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 14】 보전녹지지역안에서 건축할 수 있는 건축물(제29조제14호 관련)\n※ 시행령 별표 15 제2호의 규정에 따라 이 조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 15",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제15호"
        ],
        "scope": {
          "zones": [
            "생산녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 15】 생산녹지지역안에서 건축할 수 있는 건축물(제29조제15호 관련)\n※ 시행령 별표 16 제2호에 따라 이 조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 16",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제16호"
        ],
        "scope": {
          "zones": [
            "자연녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 16】 자연녹지지역 안에서 건축할 수 있는 건축물(제29조제16호 관련)\n※ 시행령 별표 17 제2호의 규정에 따라 이 조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 17",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제17호"
        ],
        "scope": {
          "zones": [
            "보전관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 17】 보전관리지역 안에서 건축할 수 있는 건축물(제29조제17호 관련)\n※ 시행령 별표 18 제2호에 따라 이 조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 18",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제18호"
        ],
        "scope": {
          "zones": [
            "생산관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 18】 생산관리지역안에서 건축할 수 있는 건축물(제29조제18호 관련) ※ 시행령 별표 19 제2호에 따라 이 조례가 정하는 바에 의하여 건축할\n수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 22",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제78조제1항"
        ],
        "scope": {
          "siteTypes": [
            "자연취락지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 22】 자연취락지구안에서 건축할 수 있는 건축물(제29조제22호 관련) ※ 시행령 별표 23 제2호에 따라 이 조례가 정하는 바에 의하여 건축할\n수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상남도 창녕군",
    "ordinanceTitle": "창녕군 건축 조례",
    "officialId": "2093825",
    "promulgationNo": "2914",
    "effectiveFrom": "2025-12-18",
    "clauses": [
      {
        "article": "제34조제2항제1호",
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
          "minFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하는 경우에는 다음 각 호 어느 하나에 충족하여야 한다.\n맞벽대상 건축물의 용도 및 규모: 2층 이상 연면적이 200제곱미터 이상인 모든 건축물",
        "note": null
      },
      {
        "article": "제38조의2",
        "kind": "한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조"
        ],
        "scope": {
          "buildingUses": [
            "시장정비사업복합형상가"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 시장정비 사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하로 한다.",
        "note": null
      }
    ]
  }
])
