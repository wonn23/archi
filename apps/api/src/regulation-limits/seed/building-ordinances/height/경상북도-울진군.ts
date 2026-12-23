import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 울진군",
    "ordinanceTitle": "울진군 군계획조례",
    "officialId": "2198341",
    "promulgationNo": "2813",
    "effectiveFrom": "2026-12-18",
    "clauses": [
      {
        "article": "제40조 단서",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": {
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제40조제1호",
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
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각호의 1과 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제40조제1호",
        "kind": "한도",
        "metric": "최고높이",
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
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각호의 1과 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제40조제3호",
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
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각호의 1과 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제40조제3호",
        "kind": "한도",
        "metric": "최고높이",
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
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각호의 1과 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거친 경우에는 각호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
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
        "sourceText": "[별표 3] 제1종일반주거지역안에서 건축할 수 있는 건축물\n(4층이하의 건축물에 한한다. : 제31조제3호관련)",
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
        "sourceText": "[별표 14]\n보전녹지지역안에서 건축할 수 있는 건축물(4층이하의 건물축에 한한다.제31조제14호관련)",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물\n(4층이하의 건물축에 한한다. 제31조제15호관련)",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물\n(4층이하의 건물축에 한한다. : 제31조제16호관련)",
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
        "sourceText": "[별표 17] 보전관리지역안에서 건축할 수 있는 건축물\n(4층이하의 건물축에 한한다. : 제31조제17호관련)",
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
        "sourceText": "[별표 18] 생산관리지역안에서 건축할 수 있는 건축물\n(4층이하의 건물축에 한한다. : 제31조제18호관련)",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물\n(4층이하의 건물축에 한한다 : 제31조제22호관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 울진군",
    "ordinanceTitle": "울진군 건축조례",
    "officialId": "2188599",
    "promulgationNo": "2808",
    "effectiveFrom": "2026-11-19",
    "clauses": [
      {
        "article": "제20조제4항제2호",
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
        "sourceText": "법 제43조제2항 및 영 제27조의2제4항의 규정에 의하여 용적율등 건축기준은 다음 각 호에서 정하는 바에 따라 완화 적용할 수 있다.\n높이제한: 법 제60조의 규정에 의한 해당 건축물에 적용되는 높이기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제24조제2항제3호",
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
        "sourceText": "영 제81조제4항의 규정에 의한 맞벽건축 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 의한다.\n건축물의 층수: 맞벽 되는 부분의 층수가 5층 이하로 할 것",
        "note": null
      }
    ]
  }
])
