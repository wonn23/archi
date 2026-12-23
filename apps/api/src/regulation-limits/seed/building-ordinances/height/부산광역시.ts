import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "부산광역시",
    "ordinanceTitle": "부산광역시 도시계획 조례",
    "officialId": "2120465",
    "promulgationNo": "7923",
    "effectiveFrom": "2026-04-08",
    "clauses": [
      {
        "article": "제36조제1항제2호",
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
          "maxHeightM": "15"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구안에서의 건폐율 등은 다음 각 호와 같다.\n건축물의 높이 : 15미터 이하",
        "note": null
      },
      {
        "article": "제36조제2항",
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
        "sourceText": "② 영 제72조제2항에 따라 특화경관지구안에 건축하는 건축물의 높이는 12미터를 초과할 수 없다. 다만, 허가권자가 해당 도시계획위원회의 심의를 거쳐 주위 경관에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제36조제2항 단서",
        "kind": "적용제외",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "특화경관지구"
          ]
        },
        "condition": {
          "manual": "허가권자가 해당 도시계획위원회의 심의를 거쳐 주위 경관에 지장이 없다고 인정하는 경우에는 그러하지 아니하다."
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
        "sourceText": "다만, 허가권자가 해당 도시계획위원회의 심의를 거쳐 주위 경관에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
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
        "sourceText": "[별표 3] 제1종일반주거지역안에서 건축할 수 있는 건축물(제30조제3호 관련)\n제1종일반주거지역안에서는 영 별표 4 제1호 각 목의 건축물과 같은 표 제2호에 따라 다음 각 호의 건축물을 건축할 수 있다(4층 이하의 건축물에 한정한다).",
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물(제30조제14호 관련)\n보전녹지지역안에서는 영 별표 15 제1호 각 목의 건축물과 같은 표 제2호에 따라 다음 각 호의 건축물을 건축할 수 있다(4층 이하의 건축물에 한정한다).",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물(제30조제15호 관련)\n생산녹지지역안에서는 영 별표 16 제1호의 각 목의 건축물과 같은 표 제2호에 따라 다음 각 호의 건축물을 건축할 수 있다(4층 이하의 건축물에 한정한다).",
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
        "sourceText": "[별표 16] 자연녹지지역안에서 건축할 수 있는 건축물(제30조제16호 관련)\n자연녹지지역안에서는 영 별표 17 제1호 각 목의 건축물과 같은 표 제2호에 따라 다음 각 호의 건축물을 건축할 수 있다(4층 이하의 건축물에 한정한다).",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 18",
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
        "sourceText": "[별표 18] 자연취락지구안에서 건축할 수 있는 건축물(제46조 관련)\n자연취락지구안에서는 영 별표 23 제1호 각 목의 건축물과 같은 표 제2호에 따라 다음 각 호의 건축물을 건축할 수 있다.(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "부산광역시",
    "ordinanceTitle": "부산광역시 건축 조례",
    "officialId": "2112259",
    "promulgationNo": "7894",
    "effectiveFrom": "2026-02-25",
    "clauses": [
      {
        "article": "제40조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽 대상 건축물의 용도 및 층수 등은 다음 각 호와 같다. 다만, 「국토의 계획 및 이용에 관한 법률」에 따른 지구단위계획으로 정하는 경우에는 그에 따른다.\n맞벽되는 부분의 층수는 5층이하로 할 것",
        "note": null
      },
      {
        "article": "제41조제1항",
        "kind": "위임",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "① 시장이 법 제60조제2항에 따라 도시관리를 위하여 지역, 지구 및 구역안에서 건축물의 높이를 지정할 수 있는 가로구역은 다음 각 호와 같다. \n1. 상업지역 \n2. 경관지구, 「택지개발촉진법」에 따른 택지개발지구 \n3. 「도시 및 주거환경정비법」에 따른 정비구역, 「국토의 계획 및 이용에 관한 법률」에 따른 지구단위계획구역",
        "note": "높이 값은 따로 지정·공고하거나 다른 계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제41조제2항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "② 제1항에 따라 가로구역별 높이를 지정하여 공고하려면 공고안을 작성하여 15일 이상 주민에게 공람한 후 시 위원회의 심의를 거쳐야 한다. 이를 변경할 때에도 또한 같다.",
        "note": null
      },
      {
        "article": "제41조제4항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "④ 제2항에 따라 동일한 가로구역안에서 높이를 정하는 때에는 건축물의 용도 및 형태에 따라 건축물의 높이를 다르게 정할 수 있다.",
        "note": null
      },
      {
        "article": "제41조제5항",
        "kind": "위임",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "⑤ 제1항에도 불구하고 「국토의 계획 및 이용에 관한 법률」에 따른 지구단위계획구역, 「도시 및 주거환경정비법」에 따른 정비구역, 「도시재정비 촉진을 위한 특별법」에 따른 재정비촉진지구, 「건축법」에 따른 특별건축구역 안에서의 건축물의 최고높이는 해당 법령에서 정한 기준에 따른다.",
        "note": "높이 값은 따로 지정·공고하거나 다른 계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제41조제6항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "⑥ 시장은 제1항에 따라 지정한 가로구역별 건축물 높이의 법제도 및 지역 경제 여건 등의 변화를 반영하기 위하여 5년마다 그 타당성 여부를 재검토 및 정비할 수 있다.",
        "note": null
      },
      {
        "article": "제48조제4항제2호",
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
        "sourceText": "제3항 각 호의 요건을 충족하는 경우 영 제27조의2제4항에 따른 건축기준을 완화하여 적용하는 범위는 다음 각 호의 어느 하나와 같다. 이 경우 각 호의 건축기준 완화적용에 있어 공개공지등의 면적은 법 제42조에 따른 조경면적을 제외한 면적으로 산정하며, 완화하여 적용할 수 있는 범위는 100분의 120을 초과할 수 없다.\n완화할 수 있는 높이 = [1+(공개공지등 면적÷대지면적)]×법 제60조에 따라 제한된 높이",
        "note": null
      }
    ]
  }
])
