import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 상주시",
    "ordinanceTitle": "상주시 도시계획 조례",
    "officialId": "2116275",
    "promulgationNo": "1771",
    "effectiveFrom": "2026-03-24",
    "clauses": [
      {
        "article": "제37조 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다.",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호의 어느 하나와 같다. 다만, 경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호의 어느 하나와 같다. 다만, 경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제3호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호의 어느 하나와 같다. 다만, 경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제3호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호의 어느 하나와 같다. 다만, 경관유지에 지장이 없다고 판단하여 상주시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 각호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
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
        "sourceText": "[별표 3]\n제1종일반주거지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 14]\n보전녹지지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 15]\n생산녹지지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 16]\n자연녹지지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 17]\n보전관리지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 18]\n생산관리지역안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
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
        "sourceText": "[별표 19] 계획관리지역안에서 건축할 수 없는 건축물 (제28조제19호 관련)\n1. 4층을 초과하는 모든 건축물",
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
        "sourceText": "[별표 22]\n자연취락지구안에서 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 상주시",
    "ordinanceTitle": "상주시 건축조례",
    "officialId": "2103425",
    "promulgationNo": "1762",
    "effectiveFrom": "2025-12-31",
    "clauses": [
      {
        "article": "제11조제4항",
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
        "obligation": "필수",
        "sourceText": "영 제6조제2항제3호나목에 따라 방재지구의 해당 지역에 적용되는 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준의 적용 완화 비율은 100분의 140으로 한다. 다만, 주거지역, 상업지역, 공업지역은 제외한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제25조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 용적률 등 건축기준은 다음 각 호에서 정하는 바와 같다.\n법 제60조에 따른 높이제한은 해당 건축물에 적용하는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제29조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽 건축 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 그 구역에서 정한 건축기준에 따른다.\n건축물의 층수: 맞벽 되는 부분의 층수가 5층 이하",
        "note": null
      }
    ]
  }
])
