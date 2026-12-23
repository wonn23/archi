import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 경주시",
    "ordinanceTitle": "경주시 도시계획 조례",
    "officialId": "2057435",
    "promulgationNo": "1912",
    "effectiveFrom": "2025-07-15",
    "clauses": [
      {
        "article": "제32조",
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
        "sourceText": "제32조(제1종일반주거지역 안에서 건축할 수 있는 건축물) 제1종일반주거지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 4 제1호 각 목의 건축물(4층 이하의 건축물에 한정한다)",
        "note": null
      },
      {
        "article": "제43조",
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
          "maxFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "제43조(보전녹지지역 안에서 건축할 수 있는 건축물) 보전녹지지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 15 제1호 각 목의 건축물(2층 이하의 건축물에 한한다)",
        "note": null
      },
      {
        "article": "제44조",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "제44조(생산녹지지역 안에서 건축할 수 있는 건축물) 생산녹지지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 16 제1호 각 목의 건축물(3층 이하의 건축물에 한정한다)",
        "note": null
      },
      {
        "article": "제45조",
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
        "sourceText": "제45조(자연녹지지역 안에서 건축할 수 있는 건축물) 자연녹지지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 17 제1호 각 목의 건축물(4층 이하의 건축물에 한한다)",
        "note": null
      },
      {
        "article": "제46조",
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
          "maxFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "제46조(보전관리지역 안에서 건축할 수 있는 건축물) 보전관리지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 18 제1호 각 목의 건축물(2층 이하의 건축물에 한한다)",
        "note": null
      },
      {
        "article": "제47조",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "제47조(생산관리지역 안에서 건축할 수 있는 건축물) 생산관리지역에서 건축할 수 있는 건축물은 다음 각 호와 같다.\n1. 영 별표 19 제1호 각 목의 건축물(3층 이하의 건축물에 한한다)",
        "note": null
      },
      {
        "article": "제51조",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "제51조(자연취락지구 안에서 건축할 수 있는 건축물) 영 제78조제1항 별표23 제2호에 따라 취락지구 안에서 건축할 수 있는 건축물은 다음 각 호1에 해당하는 건축물을 말한다(영 및 조례에 따라 건축할 수 있는 건축물로서 그 층수를 3층 이하의 건축물에 한한다. 다만, 자연녹지지역 또는 계획관리지역에 해당하거나 기존 연립주택에 대해서는 4층까지 허용한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "제51조 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제78조제1항"
        ],
        "scope": {
          "siteTypes": [
            "자연취락지구"
          ]
        },
        "condition": {
          "manual": "자연녹지지역 또는 계획관리지역에 해당하거나 기존 연립주택인 경우"
        },
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "제51조(자연취락지구 안에서 건축할 수 있는 건축물) 영 제78조제1항 별표23 제2호에 따라 취락지구 안에서 건축할 수 있는 건축물은 다음 각 호1에 해당하는 건축물을 말한다(영 및 조례에 따라 건축할 수 있는 건축물로서 그 층수를 3층 이하의 건축물에 한한다. 다만, 자연녹지지역 또는 계획관리지역에 해당하거나 기존 연립주택에 대해서는 4층까지 허용한다.)",
        "note": null
      },
      {
        "article": "제52조",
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
          "maxFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "특화경관지구에서의 건축물의 높이는 영 제72조제2항에 따라 2층 이하로 건축하여야 한다. 다만, 일단의 주택지조성사업 불국사 지구에서는 별표 3에서 정하는 가구별 지정 높이 이하로 건축하여야 한다. \n1. 삭제 \n2. 삭제",
        "note": null
      },
      {
        "article": "제52조 단서",
        "kind": "절차",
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
        "effect": null,
        "obligation": "필수",
        "sourceText": "다만, 일단의 주택지조성사업 불국사 지구에서는 별표 3에서 정하는 가구별 지정 높이 이하로 건축하여야 한다.",
        "note": "원문을 확인해야 함"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 경주시",
    "ordinanceTitle": "경주시 건축 조례",
    "officialId": "2075527",
    "promulgationNo": "1918",
    "effectiveFrom": "2025-10-01",
    "clauses": [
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
        "sourceText": "영 제27조의2제4항의 규정에 따라 공개공지 등을 설치하는 경우에는 다음 각 호에 따라 완화 적용 할수 있다.\n법 제60조에 따른 높이 제한은 해당 건축물에 적용하는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제32조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 할 경우에는 다음 각호의 모든 기준에 적합하게 건축하여야 한다.\n건축물의 층수 : 5층 이하일 것",
        "note": null
      }
    ]
  }
])
