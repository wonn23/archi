import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청남도 서산시",
    "ordinanceTitle": "서산시 도시계획 조례",
    "officialId": "2199375",
    "promulgationNo": "2143",
    "effectiveFrom": "2026-12-21",
    "clauses": [
      {
        "article": "제28조제1호",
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
          "minFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항 경관지구에 따라 경관지구 안에서의 건축물의 높이는 다음 각 호와 같다.\n시가지경관지구 : 2층 이상",
        "note": null
      },
      {
        "article": "제28조제2호",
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
        "sourceText": "영 제72조제2항 경관지구에 따라 경관지구 안에서의 건축물의 높이는 다음 각 호와 같다.\n특화경관지구 : 3층 이하(20미터이상 도로에 연접한 경우는 5층 이하)",
        "note": null
      },
      {
        "article": "제28조제2호 예외1",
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
        "sourceText": "영 제72조제2항 경관지구에 따라 경관지구 안에서의 건축물의 높이는 다음 각 호와 같다.\n특화경관지구 : 3층 이하(20미터이상 도로에 연접한 경우는 5층 이하)",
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
        "sourceText": "[별표 3] 제1종일반주거지역 안에서 건축할 수 있는 건축물 (조례 제25조제3호 관련)\n제1종일반주거지역 안에서는 영 [별표 4] 제1호의 각 목의 건축물과 영 [별표 4] 제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한한다)을 건축할 수 있다.",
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
        "sourceText": "[별표 14] 보전녹지지역 안에서 건축할 수 있는 건축물 (조례 제25조제14호 관련)\n보전녹지지역 안에서는 영 [별표 15] 제1호의 각 목의 건축물과 영 [별표 15] 제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한한다)을 건축할 수 있다.",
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
        "sourceText": "[별표 15] 생산녹지지역 안에서 건축할 수 있는 건축물 (조례 제25조제15호 관련) 생산녹지지역 안에서는 영 [별표 16] 제1호의 각 목의 건축물과 영 [별표 16]\n제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한한다)을 건축할 수 있다.",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물 (조례 제25조제16호 관련)\n자연녹지지역 안에서는 영 [별표 17] 제1호의 각 목의 건축물과 영 [별표 17] 제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한한다)을 건축할 수 있다.",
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
        "sourceText": "[별표 17] 보전관리지역 안에서 건축할 수 있는 건축물 (조례 제25조제17호 관련) 보전관리지역 안에서는 영 [별표 18] 제1호의 각 목의 건축물과 영 [별표 18]\n제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한함)을 건축할 수 있다.",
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
        "sourceText": "[별표 18] 생산관리지역 안에서 건축할 수 있는 건축물 (조례 제25조제18호 관련)\n생산관리지역 안에서는 영 [별표 19] 제1호의 각 목의 건축물과 영 [별표 19] 제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한함)을 건축할 수 있다.",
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
        "sourceText": "[별표 22] 자연취락지구 안에서 건축할 수 있는 건축물 (조례 제25조제22호 관련)\n자연취락지구 안에서는 영 [별표 23] 제1호의 각 목의 건축물과 영 [별표 23] 제2호에 따라 다음 각 호의 건축물(4층 이하의 건축물에 한함)을 건축할 수 있다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청남도 서산시",
    "ordinanceTitle": "서산시 건축 조례",
    "officialId": "1884433",
    "promulgationNo": "1867",
    "effectiveFrom": "2023-12-20",
    "clauses": [
      {
        "article": "제18조제2호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조의5제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "리모델링이 쉬운 구조의 공동주택을 건축하는 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "11/10",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "법 제8조 및 영 제6조의5제2항에 따른 세부기준은 다음과 같다.\n법 제60조에 따른 건축물의 높이제한 : 기준의 100분의 110",
        "note": null
      },
      {
        "article": "제18조제3호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조의5제2항"
        ],
        "scope": null,
        "condition": {
          "manual": "리모델링이 쉬운 구조의 공동주택을 건축하는 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "11/10",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "법 제8조 및 영 제6조의5제2항에 따른 세부기준은 다음과 같다.\n법 제61조에 따른 일조 등의 확보를 위한 건축물의 높이 제한 : 기준의 100분의 110",
        "note": "일조 등의 확보를 위한 높이 제한(법 제61조)에 대한 완화"
      },
      {
        "article": "제34조제1항제2호",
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
        "sourceText": "법 제59조 및 영 제81조제1항제3호에서 \"건축조례가 정하는 구역\"이라 함은 시장이 도시미관 또는 한옥 보전ㆍ진흥을 위하여 필요하다고 인정하여 건축위원회의 심의를 받은 경우를 말한다.\n건축물의 층수 및 높이 : 5층 이하로서 서로 높이가 같아야 할 것",
        "note": null
      },
      {
        "article": "제34조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽대상 건축물의 용도, 건축물의 수, 층수, 기타 기준 등은 다음 각 호의 기준에 적합하여야 한다.\n건축물의 층수 : 5층 이하일 것",
        "note": null
      },
      {
        "article": "제38조제3항제2호",
        "kind": "미구조화",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제27조의2제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 영 같은 조 같은 항의 범위 이내에서 완화 적용할 수 있다.\n법 제60조에 따른 높이제한 : 높이제한 기준 × [1 + (공개빈터로 제공한 면적 ÷ 대지면적)]",
        "note": "완화 산식이 그림으로 들어 있어 읽지 못함. 원문을 확인해야 함"
      }
    ]
  }
])
