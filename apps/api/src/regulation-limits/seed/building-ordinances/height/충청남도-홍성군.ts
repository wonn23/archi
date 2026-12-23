import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청남도 홍성군",
    "ordinanceTitle": "홍성군 군계획 조례",
    "officialId": "2194817",
    "promulgationNo": "3272",
    "effectiveFrom": "2026-12-15",
    "clauses": [
      {
        "article": "제34조",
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
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구에서 건축하는 건축물의 높이는 20미터 이하 층수는 5층 이하로 한다(단, 주거지역ㆍ상업지역ㆍ공업지역 이외 지역에서는 3층 및 12미터 이하로 한다).",
        "note": null
      },
      {
        "article": "제34조",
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
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구에서 건축하는 건축물의 높이는 20미터 이하 층수는 5층 이하로 한다(단, 주거지역ㆍ상업지역ㆍ공업지역 이외 지역에서는 3층 및 12미터 이하로 한다).",
        "note": null
      },
      {
        "article": "제34조 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구"
          ]
        },
        "condition": {
          "manual": "주거지역ㆍ상업지역ㆍ공업지역 이외 지역"
        },
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구에서 건축하는 건축물의 높이는 20미터 이하 층수는 5층 이하로 한다(단, 주거지역ㆍ상업지역ㆍ공업지역 이외 지역에서는 3층 및 12미터 이하로 한다).",
        "note": null
      },
      {
        "article": "제34조 예외1",
        "kind": "조건부한도",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구"
          ]
        },
        "condition": {
          "manual": "주거지역ㆍ상업지역ㆍ공업지역 이외 지역"
        },
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구에서 건축하는 건축물의 높이는 20미터 이하 층수는 5층 이하로 한다(단, 주거지역ㆍ상업지역ㆍ공업지역 이외 지역에서는 3층 및 12미터 이하로 한다).",
        "note": null
      },
      {
        "article": "별표 5",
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
        "sourceText": "【별표 5】 제1종 일반주거지역에서 건축할 수 있는 건축물(제29조제3호 관련)\n1. 영에 따라 건축할 수 있는 건축물[4층 이하(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다. 다만, 4층 이하의 범위에서 도시ㆍ군계획조례로 따로 층수를 정하는 경우에는 그 층수 이하의 건축물만 해당한다］",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 5 예외1",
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
        "sourceText": "【별표 5】 제1종 일반주거지역에서 건축할 수 있는 건축물(제29조제3호 관련)\n1. 영에 따라 건축할 수 있는 건축물[4층 이하(「주택법 시행령」 제3조제1항제1호에 따른 단지형 연립주택 및 같은 항 제1호의2에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다. 이하 이 호에서 같다)의 건축물만 해당한다. 다만, 4층 이하의 범위에서 도시ㆍ군계획조례로 따로 층수를 정하는 경우에는 그 층수 이하의 건축물만 해당한다］",
        "note": null
      },
      {
        "article": "별표 16",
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
        "sourceText": "【별표 16] 보전녹지지역에서 건축할 수 있는 건축물(제29조제14호 관련)\n1. 영에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 17",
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
        "sourceText": "【별표 17] 생산녹지지역에서 건축할 수 있는 건축물(제29조제15호 관련)\n1. 영에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 18",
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
        "sourceText": "【별표 18] 자연녹지지역에서 건축할 수 있는 건축물(제29조제16호 관련)\n1. 영에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 19",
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
        "sourceText": "【별표 19] 보전관리지역에서 건축할 수 있는 건축물(제29조제17호 관련)\n1. 영에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 20",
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
        "sourceText": "【별표 20] 생산관리지역에서 건축할 수 있는 건축물(제29조제18호 관련)\n1. 영에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 21",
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
        "sourceText": "[별표 21] 계획관리지역에서 건축할 수 없는 건축물(제29조제19호 관련) 1. 영에 따라 건축할 수 없는 건축물\n가. 4층을 초과하는 모든 건축물",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 24",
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
        "sourceText": "【별표 24] 자연취락지구에서 건축할 수 있는 건축물(제29조제22호 관련)\n1. 영에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청남도 홍성군",
    "ordinanceTitle": "홍성군 건축 조례",
    "officialId": "2194921",
    "promulgationNo": "3271",
    "effectiveFrom": "2026-12-15",
    "clauses": [
      {
        "article": "제20조",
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
            "maxRatio": "11/10",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "법 제8조와 영 제6조의5제2항에 따라 리모델링이 용이한 구조의 공동주택을 건축하는 경우에는 법 제56조ㆍ법 제60조와 제61조에 따른 기준을 100분의 110의 비율로 완화하여 적용할 수 있다. 다만,「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경정비법」 제4조에 따라 정비계획이 수립된 경우에는 그 결정과 수립된 계획에 의하여야 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제43조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽대상 건축물의 용도, 건축물의 수, 층수, 그 밖의 기준 등은 다음 각 호의 기준에 적합하여야 한다.\n건축물의 층수: 5층 이하일 것",
        "note": null
      },
      {
        "article": "제46조제3항제2호",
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
        "obligation": "재량",
        "sourceText": "영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 영 같은 조 같은 항의 범위에서 완화 적용할 수 있다.\n법 제60조에 따른 높이제한\n: 높이제한 기준 × [1 + (공개공지로 제공한 면적 ÷ 대지면적)]",
        "note": null
      }
    ]
  }
])
