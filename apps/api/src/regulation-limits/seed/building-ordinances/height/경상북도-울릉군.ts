import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상북도 울릉군",
    "ordinanceTitle": "울릉군 군계획 조례",
    "officialId": "2125271",
    "promulgationNo": "2248",
    "effectiveFrom": "2026-04-20",
    "clauses": [
      {
        "article": "제28조제2호",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제1항 본문에서 “도시ㆍ군계획조례가 정하는 건축물”이란 다음 각 호의 건축물을 말한다.\n높이: 3층 이하",
        "note": null
      },
      {
        "article": "별표 1",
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
        "sourceText": "【별표 1】 제1종일반주거지역 안에서 건축할 수 있는 건축물(제27조제1호 관련)\n1. 영 별표 4 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 7",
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
        "sourceText": "【별표 7】 보전녹지지역 안에서 건축할 수 있는 건축물(제27조제7호 관련)\n1. 영 별표 15 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 8",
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
        "sourceText": "【별표 8】 자연녹지지역 안에서 건축할 수 있는 건축물(제27조제8호 관련)\n1. 영 별표 17 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 9",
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
        "sourceText": "【별표 9】 보전관리지역 안에서 건축할 수 있는 건축물(제27조제9호 관련)\n1. 영 별표 18 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 10",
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
        "sourceText": "【별표 10】 생산관리지역 안에서 건축할 수 있는 건축물(제27조제10호 관련)\n1. 영 별표 19 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 11",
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
        "sourceText": "【별표 11】 계획관리지역 안에서 건축할 수 없는 건축물(제27조제11호 관련) 1. 다음 각 목의 건축물로 한정한다.\n가. 4층을 초과하는 모든 건축물",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 14",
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
        "sourceText": "【별표 14】 자연취락지구 안에서 건축할 수 있는 건축물(제29조 관련)\n1. 영 별표 23 제1호에 따른 건축물로서 4층 이하의 건축물로 한정한다.2. 다음 각 목의 건축물로 4층 이하의 건축물로 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상북도 울릉군",
    "ordinanceTitle": "울릉군 건축 조례",
    "officialId": "1770513",
    "promulgationNo": "2087",
    "effectiveFrom": "2022-12-30",
    "clauses": [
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 용이한 구조의 공동주택을 건축하는 경우에는 법 제56조ㆍ법 제60조 및 법 제61조에 따른 기준을 100분의 120의 비율로 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경 정비법」제4조에 따라 정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 의하여야 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제32조제2항제2호",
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
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항의 규정에 의거 맞벽건축을 하고자 하는 경우에는 다음 각 호의 기준에 적합하여야 한다. 다만, 지구단위계획구역의 경우에는 당해구역에서 정한 건축기준에 의한다.\n맞벽건축물의 수는 인접하는 2개 이상의 건축물로 하며 층수는 4층 이하에 한한다.",
        "note": null
      },
      {
        "article": "제35조제4항제2호",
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
        "sourceText": "영 제27조의2제4항의 규정에 의한 건축기준을 완화하여 적용하는 범위는 다음 각호와 같다.\n법 제60조의 규정에 의한 도로너비에 의한 높이제한은 당해 건축물에 적용되는 높이기준의 1.2배이하",
        "note": null
      }
    ]
  }
])
