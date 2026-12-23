import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 고령군",
    "ordinanceTitle": "고령군 군계획 조례",
    "officialId": "2122635",
    "promulgationNo": "2593",
    "effectiveFrom": "2026-04-14",
    "clauses": [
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조제3호 관련)\n1. 영 별표 4 제1호에 따라 건축할 수 있는 건축물[4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다］",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 3 예외1",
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조제3호 관련)\n1. 영 별표 4 제1호에 따라 건축할 수 있는 건축물[4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다］",
        "note": null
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
        "sourceText": "【별표 14】 보전녹지지역안에서 건축할 수 있는 건축물(제31조제14호 관련)\n1. 영 별표 15 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 15】 생산녹지지역안에서 건축할 수 있는 건축물(제31조제15호 관련)\n1. 영 별표 16 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 16】 자연녹지지역안에서 건축할 수 있는 건축물(제31조제16호 관련)\n1. 영 별표 17 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 17】 보전관리지역안에서 건축할 수 있는 건축물(제31조제17호 관련)\n1. 영 별표 18 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 18】 생산관리지역안에서 건축할 수 있는 건축물(제31조제18호 관련)\n1. 영 별표 19 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 19",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제19호"
        ],
        "scope": {
          "zones": [
            "계획관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "【별표 19】 계획관리지역안에서 건축할 수 없는 건축물(제31조제19호 관련) 1. 영 별표 20 제1호에 따라 건축할 수 없는 건축물\n가. 4층을 초과하는 모든 건축물",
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
        "sourceText": "【별표 22】 자연취락지구안에서 건축할 수 있는 건축물(제31조제22호 관련)\n1. 영 별표 23 제1호에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 고령군",
    "ordinanceTitle": "고령군 건축 조례",
    "officialId": "1901319",
    "promulgationNo": "2483",
    "effectiveFrom": "2023-12-31",
    "clauses": [
      {
        "article": "제4조제4항",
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
            "maxRatio": "5/4",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "영 제6조제1항제8호 및 제2항제3호의 규정에 의거 「국토의 계획 및 이용에 관한 법률」 제37조에 따라 지정된 방재지구와 「급경사지 재해예방에 관한 법률」제6조에 따라 지정된 붕괴위험지역에서는 건폐율,용적률,건축물의 높이제한,일조 등의 확보를 위한 건축물의 높이제한을 적용함에 있어 당해지역에 적용하는 기준에 100분의 125를 적용한다.",
        "note": null
      },
      {
        "article": "제24조의4제3호",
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
        "sourceText": "영 제81조제4항의 규정에 의한 맞벽건축 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 의한다.\n건축물의 층수 : 맞벽 되는 부분의 층수가 5층 이하로 할 것",
        "note": null
      },
      {
        "article": "제27조제4항제2호",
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
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음과 같다.\n법 제60조에 따른 높이제한은 건축물에 적용되는 높이기준의 1.2배 이하를 적용한다.",
        "note": null
      }
    ]
  }
])
