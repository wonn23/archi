import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 여수시",
    "ordinanceTitle": "여수시 도시계획 조례",
    "officialId": "2191891",
    "promulgationNo": "2330",
    "effectiveFrom": "2026-12-07",
    "clauses": [
      {
        "article": "제25조제2항 단서",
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
          "manual": "법 제30조에 따른 도시관리계획 결정으로 그 높이를 따로 정한 지역의 경우와「건축법」제46조에 따라 건축선을 따로 지정한 지역은 제외한다."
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
        "sourceText": "다만, 법 제30조에 따른 도시관리계획 결정으로 그 높이를 따로 정한 지역의 경우와「건축법」제46조에 따라 건축선을 따로 지정한 지역은 제외한다.",
        "note": null
      },
      {
        "article": "제25조제2항제1호",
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
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서 건축물의 높이는 다음 각 호와 같다. 다만, 법 제30조에 따른 도시관리계획 결정으로 그 높이를 따로 정한 지역의 경우와「건축법」제46조에 따라 건축선을 따로 지정한 지역은 제외한다.\n자연경관지구 : 12미터 이하",
        "note": null
      },
      {
        "article": "제25조제2항제2호",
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
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서 건축물의 높이는 다음 각 호와 같다. 다만, 법 제30조에 따른 도시관리계획 결정으로 그 높이를 따로 정한 지역의 경우와「건축법」제46조에 따라 건축선을 따로 지정한 지역은 제외한다.\n특화경관지구 : 12미터 이하",
        "note": null
      },
      {
        "article": "제25조제2항제3호",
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
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서 건축물의 높이는 다음 각 호와 같다. 다만, 법 제30조에 따른 도시관리계획 결정으로 그 높이를 따로 정한 지역의 경우와「건축법」제46조에 따라 건축선을 따로 지정한 지역은 제외한다.\n시가지경관지구 : 12미터 이하",
        "note": null
      },
      {
        "article": "제25조제3항",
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
          "maxHeightM": "30"
        },
        "obligation": "필수",
        "sourceText": "③ 영 제72조제2항에 따른 경관지구(제2종 일반주거지역ㆍ준주거지역ㆍ중심상업지역 및 일반상업지역은 제외한다)안에서 건축물의 규모는 각 입면부의 총 길이(가로 길이에 한함)를 30미터 이하(가시되지 않는 지하층은 제외)로 하며, 연면적은 1천500제곱미터를 초과할 수 없다. 다만, 자연여건 등에 따라 경관유지에 지장이 없거나 토지이용을 높일 필요가 있는 지역으로서 위원회의 심의를 거친 경우에는 연면적 3천제곱미터까지로 할 수 있다.",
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
        "sourceText": "[별표 3] 제1종 일반주거지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 15] 생산녹지지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 17] 보전관리지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 18] 생산관리지역 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 19] 계획관리지역 안에서 건축할 수 없는 건축물\n1. 4층 이하의 범위에서 4층을 초과하는 모든 건축물",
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
        "sourceText": "[별표 22] 자연취락지구 안에서 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 여수시",
    "ordinanceTitle": "여수시 건축 조례",
    "officialId": "2161951",
    "promulgationNo": "2301",
    "effectiveFrom": "2026-08-14",
    "clauses": [
      {
        "article": "제3조제4항",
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
        "obligation": "재량",
        "sourceText": "영 제6조제2항제3호나목에 따라 방재지구, 붕괴위험지역의 대지에 건축하는 건축물로서 재해예방을 위한 조치가 필요한 경우에는 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140 이하의 범위에서 완화하여 적용할 수 있다.",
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 쉬운 구조의 공동주택을 건축하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120의 비율의 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제27조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다.\n건축물 높이의 제한 완화 : 다음 산식에 따라 산출된 높이 이하\n[1＋(공개공지 등 면적/대지면적)]×법 제60조에 따른 높이제한 기준",
        "note": null
      },
      {
        "article": "제33조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽건축에 필요한 사항은 다음 각 호와 같다. 다만, 도시설계 등 계획적인 개발계획이 수립된 지구단위계획구역과 주거환경개선정비구역은 그 기준에 의한다.\n맞벽 건축물의 층수 : 맞벽이 되는 부분의 층수를 5층 이하로 할 것(다만, 상업지역의 맞벽 건축물의 경우에는 그렇지 않다.)",
        "note": "단서는 원문을 확인해야 함"
      }
    ]
  }
])
