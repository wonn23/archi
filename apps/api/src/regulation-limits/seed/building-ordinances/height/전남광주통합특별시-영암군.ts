import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 영암군",
    "ordinanceTitle": "영암군 도시계획 조례",
    "officialId": "2158147",
    "promulgationNo": "3022",
    "effectiveFrom": "2026-08-06",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 3] 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조3호관련)\n( 4층 이하의 건축물에 한한다 )\n1. 영 제71조제1항제3호 별표4 제1호 각 목의 건축물(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다.)",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 3] 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조3호관련)\n( 4층 이하의 건축물에 한한다 )\n1. 영 제71조제1항제3호 별표4 제1호 각 목의 건축물(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다.)",
        "note": null
      },
      {
        "article": "별표 4",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제4호"
        ],
        "scope": {
          "zones": [
            "제2종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "20"
        },
        "obligation": "필수",
        "sourceText": "■ 영암군 도시계획 조례 [별표 4] 제2종일반주거지역안에서 건축할 수 있는 건축물(31조제4호관련)\n( 20층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 14] 보전녹지지역안에서 건축할 수 있는 건축물(제31조제14호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 15] 생산녹지지역안에서 건축할 수 있는 건축물(제31조제15호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물(제31조제16호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 17] 보전관리지역안에서 건축할 수 있는 건축물(제31조제17호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 18] 생산관리지역안에서 건축할 수 있는 건축물(제31조제18호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 19] 계획관리지역안에서 건축할 수 없는 건축물(제31조제19호관련)\n( 4층 이하의 건축물에 한한다 )",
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
        "sourceText": "■ 영암군 도시계획 조례 [별표 22] 자연취락지구안에서 건축할 수 있는 건축물(제31조제22호관련)\n( 4층 이하의 건축물에 한한다 )",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 영암군",
    "ordinanceTitle": "영암군 건축 조례",
    "officialId": "2158047",
    "promulgationNo": "3022",
    "effectiveFrom": "2026-08-06",
    "clauses": [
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
        "obligation": "재량",
        "sourceText": "영 제27조2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 영 동조 동항의 범위 내에서 완화 적용할 수 있다.\n법 제60조에 따른 높이 제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제33조제2항제2호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽 대상건축물의 용도, 맞벽건축물의 수 및 층수라 함은 다음 각 호와 같다.\n건축물의 층수 : 맞벽 부분의 층수가 5층 이하로 할 것",
        "note": null
      },
      {
        "article": "제35조의2제1항제3호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "녹색건축물 조성 지원법 제15조"
        ],
        "scope": null,
        "condition": {
          "manual": "녹색건축 인증·에너지효율 등 녹색건축물 완화 대상인 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "23/20",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "「녹색건축물 조성 지원법」제15조제3항에 따른 건축기준 완화 및 재정지원 범위는 다음 각 호와 같다.\n법 제60조에 따른 높이 제한 : 해당 건축물에 적용하는 높이기준의 100분의 115 이하",
        "note": null
      }
    ]
  }
])
