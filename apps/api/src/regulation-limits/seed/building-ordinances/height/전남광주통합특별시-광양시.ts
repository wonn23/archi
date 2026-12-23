import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 광양시",
    "ordinanceTitle": "광양시 도시계획 조례",
    "officialId": "2105463",
    "promulgationNo": "2293",
    "effectiveFrom": "2025-12-31",
    "clauses": [
      {
        "article": "제37조 단서",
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
          "manual": "위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다."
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
        "sourceText": "다만 위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제37조제1호",
        "kind": "한도",
        "metric": "최고층수",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같으며, 다만 위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.\n자연경관지구 : 3층 이하",
        "note": null
      },
      {
        "article": "제37조제2호",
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
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같으며, 다만 위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.\n특화경관지구 : 3층 이하",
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
        "sourceText": "[별표 4] 제1종일반주거지역안에서 건축할 수 있는 건축물(제32조제1항제3호 관련)\n1. 영 별표 4 제1호 각 목의 건축물[4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다]",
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
        "sourceText": "[별표 4] 제1종일반주거지역안에서 건축할 수 있는 건축물(제32조제1항제3호 관련)\n1. 영 별표 4 제1호 각 목의 건축물[4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다]",
        "note": null
      },
      {
        "article": "별표 15",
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
        "sourceText": "[별표 15] 보전녹지지역안에서 건축할 수 있는 건축물(제32조제1항제14호 관련)\n1. 영 별표 15 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 16",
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
        "sourceText": "[별표 16] 생산녹지지역안에서 건축할 수 있는 건축물(제32조제1항제15호 관련)\n1. 영 별표 16 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 17",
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
        "sourceText": "[별표 17] 자연녹지지역안에서 건축할 수 있는 건축물(제32조제1항제16호 관련)\n1. 영 별표 17 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 18",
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
        "sourceText": "[별표 18] 보전관리지역안에서 건축할 수 있는 건축물(제32조제1항제17호 관련)\n1. 영 별표 18 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 19",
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
        "sourceText": "[별표19] 생산관리지역안에서 건축할 수 있는 건축물(제32조제1항제18호 관련)\n1. 영 별표 19 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 23",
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
        "sourceText": "[별표 23] 자연취락지구안에서 건축할 수 있는 건축물(제32조제1항제22호 관련)\n1. 영 별표 23 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 광양시",
    "ordinanceTitle": "광양시 건축 조례",
    "officialId": "2105721",
    "promulgationNo": "2298",
    "effectiveFrom": "2025-12-31",
    "clauses": [
      {
        "article": "제3조제4항",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조제2항제3호나목"
        ],
        "scope": null,
        "condition": {
          "manual": "방재지구 등에서 재해예방을 위한 조치가 필요한 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "7/5",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "영 제6조제2항제3호에 따라 방재지구 및 붕괴위험지역의 대지에 건축하는 건축물로서 재해예방을 위한 조치가 필요한 경우 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140 이하의 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제29조제4항제2호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제27조의2제4항"
        ],
        "scope": null,
        "condition": {
          "manual": "공개 공지등을 설치하는 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "6/5",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "영 제27조의2제4항에 따라 공개공지 등을 설치한 건축물은 다음 각 호의 범위에서 용적률 및 건축물의 높이 제한을 완화하여 적용할 수 있다.\n법 제60조에 따른 높이제한 : 해당 건축물에 적용되는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제35조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 전부에 해당하는 기준에 적합하게 건축 해야 한다.\n맞벽건축물의 층수 : 5층 이하일 것",
        "note": null
      }
    ]
  }
])
