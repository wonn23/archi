import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상남도 밀양시",
    "ordinanceTitle": "밀양시 도시계획 조례",
    "officialId": "2035513",
    "promulgationNo": "1807",
    "effectiveFrom": "2025-05-08",
    "clauses": [
      {
        "article": "제36조제1항 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제36조제1항제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제1항제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제1항제3호",
        "kind": "한도",
        "metric": "최고층수",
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
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n시가지경관지구 : 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제1항제3호",
        "kind": "한도",
        "metric": "최고높이",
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
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n시가지경관지구 : 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제1항제4호",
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
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제1항제4호",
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
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제36조제2항",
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
          "manual": "② 건축물의 높이는 옥상에 설치하는 계단탑, 승강기탑, 망루, 장식탑, 그 밖에 이와 비슷한 것을 포함한다. 다만, 피뢰침 및 공청안테나는 제외한다."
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
        "sourceText": "② 건축물의 높이는 옥상에 설치하는 계단탑, 승강기탑, 망루, 장식탑, 그 밖에 이와 비슷한 것을 포함한다. 다만, 피뢰침 및 공청안테나는 제외한다.",
        "note": null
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
        "sourceText": "[별표 19] 계획관리지역에서 건축할 수 없는 건축물(제31조제19호 관련)\n1. 4층을 초과하는 모든 건축물",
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
        "sourceText": "[별표 22] 자연취락지구 안에서 건축할 수 있는 건축물 (제31조제22호 관련)\n1. 영 별표 23 제1호 본문의 단서 규정에 따라 영에서 건축할 수 있는 건축물의 층수는 4층 이하로 한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상남도 밀양시",
    "ordinanceTitle": "밀양시 건축 조례",
    "officialId": "1909271",
    "promulgationNo": "1702",
    "effectiveFrom": "2024-02-23",
    "clauses": [
      {
        "article": "제3조제6항",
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
        "sourceText": "「국토의 계획 및 이용에 관한 법률」 제37조에 따라 지정된 방재지구에 건축하는 건축물은 영 제6조제2항제3호나목에 따라 해당 지역에 적용되는 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140이하로 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제4조의2",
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
            "maxRatio": "6/5",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "법 제8조 및 영 제6조의5에 따라 공동주택을 리모델링이 쉬운 구조로 건축허가를 신청하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120의 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제28조제2항제3호",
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
          "maxFloors": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따른 맞벽건축의 기준은 다음 각 호와 같다.\n층수는 10층 이하일 것. 다만, 건축물간의 높이 차이는 최고 높은 건축물 높이의 3분의 1이내일 것",
        "note": "단서는 원문을 확인해야 함"
      },
      {
        "article": "제32조제4항제2호",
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
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다. 다만 해당 대지에 적용되는 용적률 및 건축물의 높이제한은 기준의 1.2배를 초과 할 수 없다.\n법 제60조에 따른 높이제한 완화는 다음 산식에 따라 산출된 높이제한 이하\n[1+공개공지등 면적－(공개공지등 설치의무 면적, 의무대상이 아닌 경우 대지면적의 5퍼센트)｝/대지면적］× 법 제60조에 따른 높이제한 기준",
        "note": null
      }
    ]
  }
])
