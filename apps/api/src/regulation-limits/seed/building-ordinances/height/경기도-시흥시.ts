import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경기도 시흥시",
    "ordinanceTitle": "시흥시 도시계획 조례",
    "officialId": "2164147",
    "promulgationNo": "2633",
    "effectiveFrom": "2026-08-20",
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
        "sourceText": "〔별표 3〕 제1종일반주거지역안에서 건축할 수 있는 건축물(제28조제3호 관련) 1. 영 별표 4 제1호에 따라 건축할 수 있는 건축물\n2. 시 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 12",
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
        "sourceText": "〔별표 12〕 보전녹지지역안에서 건축할 수 있는 건축물(제28조제12호 관련) 1. 영 별표 15 제1호에 따라 건축할 수 있는 건축물\n2. 시 조례에 따라 건축할 수 있는 건축물(2층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 13",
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
        "sourceText": "〔별표 13〕 자연녹지지역안에서 건축할 수 있는 건축물(제28조제13호 관련) 1. 영 별표 17 제1호에 따라 건축할 수 있는 건축물\n2. 시 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경기도 시흥시",
    "ordinanceTitle": "시흥시 건축 조례",
    "officialId": "2196147",
    "promulgationNo": "2661",
    "effectiveFrom": "2026-12-17",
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 쉬운 구조의 공동주택을 건축하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120의 비율로 완화하여 적용할 수 있다. 다만,「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경정비법」 제8조에 따라 정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 따른다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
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
        "sourceText": "영 제81조제4항 규정에 의한 맞벽 대상건축물의 용도, 맞벽건축물의 수 및 층수는 다음 각 호와 같다.\n맞벽 건축물의 층수: 5층 이하\nㆍ",
        "note": null
      },
      {
        "article": "제36조제3항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다. 다만, 해당지역에 적용되는 용적률과 해당건축물에 적용되는 높이제한 기준의 1.2배를 초과할 수 없다.\n건축물의 높이제한 완화: 다음 산식에 따라 산출된 높이 이하\n[1+(공개공지 등 면적/대지면적)] × 법 60조에 따른 높이 제한 기준",
        "note": null
      }
    ]
  }
])
