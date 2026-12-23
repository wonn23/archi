import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청북도 보은군",
    "ordinanceTitle": "보은군 군계획 조례",
    "officialId": "2192413",
    "promulgationNo": "3634",
    "effectiveFrom": "2026-12-08",
    "clauses": [
      {
        "article": "제32조제4항 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제32조제4항제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구: 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제32조제4항제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구: 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제32조제4항제2호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구: 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제32조제4항제2호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구: 3층 또는 12미터 이하",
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
        "sourceText": "[별표3] 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조제3호 관련) 1.「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표14] 보전녹지지역안에서 건축할 수 있는 건축물(제31조제14호 관련) 1.「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표15] 생산녹지지역안에서 건축할 수 있는 건축물(제31조제15호 관련) 1. 「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층이하의 건축물에 한한다)",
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
        "sourceText": "[별표16] 자연녹지지역안에서 건축할 수 있는 건축물(제31조제16호 관련) 1. 「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층이하의 건축물에 한한다)",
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
        "sourceText": "[별표17] 보전관리지역안에서 건축할 수 있는 건축물(제31조제17호 관련) 1. 「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층이하의 건축물에 한한다)",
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
        "sourceText": "[별표18] 생산관리지역안에서 건축할 수 있는 건축물(제31조제18호 관련) 1.「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 19] 계획관리지역 안에서 건축할 수 없는 건축물(제31조제19호 관련) 1. 「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 없는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물(제31조제22호 관련) 1.「보은군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청북도 보은군",
    "ordinanceTitle": "보은군 건축 조례",
    "officialId": "2046641",
    "promulgationNo": "3004",
    "effectiveFrom": "2025-06-27",
    "clauses": [
      {
        "article": "제28조제4항제2호",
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
            "maxRatio": null,
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다.\n건축물높이의 제한 완화: 다음 계산식에 따라 산출된 높이 이하\n［1＋(공개공지 등 면적)/대지면적]×법 제60조에 따른 높이제한 기준",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 기준 전부를 적용하여 건축을 하여야 한다.\n맞벽건축물의 층수: 5층 이하일 것",
        "note": null
      }
    ]
  }
])
