import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 영주시",
    "ordinanceTitle": "영주시 도시계획 조례",
    "officialId": "2099533",
    "promulgationNo": "1701",
    "effectiveFrom": "2025-12-29",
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
        "sourceText": "[별표 3] 제1종 일반주거지역안에서 건축할 수 있는 건축물(제26조제3호관련)\n1. 건축할 수 있는 건축물[4층 이하(「주택법 시행령」제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축에 한한다]",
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
        "sourceText": "[별표 3] 제1종 일반주거지역안에서 건축할 수 있는 건축물(제26조제3호관련)\n1. 건축할 수 있는 건축물[4층 이하(「주택법 시행령」제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축에 한한다]",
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물(제26조제14호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물(제26조제15호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물(제26조제16호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 17] 보전관리지역안에서 건축할 수 있는 건축물(제26조제17호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 18] 생산관리지역안에서 건축할 수 있는 건축물(제26조제18호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 19] 계획관리지역안에서 건축할 수 없는 건축물(제26조제19호 관련) 1. 건축할 수 없는 건축물\n가. 4층을 초과하는 모든 건축물",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물(제26조제22호관련)\n1. 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 영주시",
    "ordinanceTitle": "영주시 건축 조례",
    "officialId": "2159003",
    "promulgationNo": "1732",
    "effectiveFrom": "2026-08-10",
    "clauses": [
      {
        "article": "제6조",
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 용이한 구조의 공동주택을 건축하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120의 비율로 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경정비법」제4조에 따라 정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 의하여야 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제34조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 완화 적용할 수 있다.\n법 제60조에 따른 높이제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제39조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축의 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 구역에서 정한 건축기준에 따른다.\n맞벽되는 부분의 층수는 5층 이하로 한다.",
        "note": null
      }
    ]
  }
])
