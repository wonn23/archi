import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 함평군",
    "ordinanceTitle": "함평군 군계획 조례",
    "officialId": "2181403",
    "promulgationNo": "2998",
    "effectiveFrom": "2026-10-30",
    "clauses": [
      {
        "article": "제31조",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 층수는 3층 이하 높이는 12미터 이하까지 건축할 수 있다. 다만 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 5층 이하 높이는 20미터까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제31조",
        "kind": "한도",
        "metric": "최고높이",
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
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 층수는 3층 이하 높이는 12미터 이하까지 건축할 수 있다. 다만 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 5층 이하 높이는 20미터까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제31조 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": {
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안"
        },
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "재량",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 층수는 3층 이하 높이는 12미터 이하까지 건축할 수 있다. 다만 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 5층 이하 높이는 20미터까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제31조 예외1",
        "kind": "조건부한도",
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
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안"
        },
        "effect": {
          "maxHeightM": "20"
        },
        "obligation": "재량",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 층수는 3층 이하 높이는 12미터 이하까지 건축할 수 있다. 다만 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역 안에서는 5층 이하 높이는 20미터까지 건축할 수 있다.",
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
        "sourceText": "【별표 3】 제1종 일반주거지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "【별표 14】\n보전녹지지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다.)",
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
        "sourceText": "【별표 15】\n생산녹지지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "【별표 16】\n자연녹지지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "【별표 17】\n보전관리지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "【별표 18】\n생산관리지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "【별표 22】\n자연취락지구 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 함평군",
    "ordinanceTitle": "함평군 건축 조례",
    "officialId": "2087283",
    "promulgationNo": "2954",
    "effectiveFrom": "2025-11-12",
    "clauses": [
      {
        "article": "제4조의3",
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 용이한 구조로 공동주택의 건축허가를 신청하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120이내의 비율로 완화하여 적용할 수 있다..",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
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
            "maxRatio": null,
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다.\n건축물높이의 제한 완화 : 다음 산식에 따라 산출된 높이 이하\n［1＋(공개공지등 면적)/대지면적]×법 제60조에 따른 높이제한 기준",
        "note": null
      },
      {
        "article": "제38조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 전부에 해당하는 기준에 적합하게 건축을 하여야 한다. 다만, 도시설계 등 계획적인 개발계획이 수립된 지구단위계획구역과 주거환경개선 정비구역은 그 기준에 따른다.\n맞벽건축물의 층수 : 5층 이하일 것",
        "note": null
      }
    ]
  }
])
