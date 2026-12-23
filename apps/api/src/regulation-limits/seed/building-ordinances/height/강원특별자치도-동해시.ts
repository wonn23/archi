import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "강원특별자치도 동해시",
    "ordinanceTitle": "동해시 도시계획 조례",
    "officialId": "2194559",
    "promulgationNo": "2551",
    "effectiveFrom": "2026-12-15",
    "clauses": [
      {
        "article": "제38조제1호",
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
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "경관지구안에 건축하는 건축물의 높이는 다음 각 호에 따른다.\n자연경관지구 : 4층 이하(14미터 이하)",
        "note": null
      },
      {
        "article": "제38조제1호",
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
          "maxHeightM": "14"
        },
        "obligation": "필수",
        "sourceText": "경관지구안에 건축하는 건축물의 높이는 다음 각 호에 따른다.\n자연경관지구 : 4층 이하(14미터 이하)",
        "note": null
      },
      {
        "article": "제38조제2호",
        "kind": "한도",
        "metric": "최저층수",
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
          "minFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "경관지구안에 건축하는 건축물의 높이는 다음 각 호에 따른다.\n시가지경관지구 : 2층 이상(단, 폭15미터 이상의 도로에 접하는 경우에적용한다.)",
        "note": null
      },
      {
        "article": "제38조제3호",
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
        "sourceText": "경관지구안에 건축하는 건축물의 높이는 다음 각 호에 따른다.\n특화경관지구 : 5층 이하(17미터 이하)",
        "note": null
      },
      {
        "article": "제38조제3호",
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
          "maxHeightM": "17"
        },
        "obligation": "필수",
        "sourceText": "경관지구안에 건축하는 건축물의 높이는 다음 각 호에 따른다.\n특화경관지구 : 5층 이하(17미터 이하)",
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
        "sourceText": "[별표 3] 제1종일반주거지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 4",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제4호"
        ],
        "scope": {
          "zones": [
            "제2종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "18"
        },
        "obligation": "필수",
        "sourceText": "[별표 4] 제2종일반주거지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(18층이하로 하고 2개 이상의 건축물을 건축할 경우에는 그 건축물의 평균 층수를 18층이하로 한한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음 / 여러 동이면 평균 층수로 따짐(원문 확인)"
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 16] 자연녹지지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 17] 보전관리지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 18] 생산관리지역안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 19] 계획관리지역안에서 건축할 수 없는 건축물(제31조 관련) ※ 시행령 및 우리시 조례에 의하여 건축할 수 없는 건축물\n가. 4층을 초과하는 모든 건축물",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물(제31조 관련)\n※ 시행령 및 우리시 조례에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "강원특별자치도 동해시",
    "ordinanceTitle": "동해시 건축 조례",
    "officialId": "2129057",
    "promulgationNo": "2506",
    "effectiveFrom": "2026-05-12",
    "clauses": [
      {
        "article": "제16조",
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
        "sourceText": "법 제8조 및 영 제6조의5제2항에 따라 리모델링이 쉬운 구조의 공동주택을 건축하는 경우에는 법 제56조, 법 제60조 및 법 제61조에 따른 기준의 100분의 110 이하의 범위에서 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경정비법」 제4조에 따라 정비계획이 수립되었을 때에는 그 계획에 따른다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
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
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따라 건축물의 대지에 공개공지등을 설치하는 경우 완화하여 적용하는 건축기준은 다음 각 호와 같다. 다만, 해당 지역에 적용되는 용적률 및 높이 제한 기준의 1.2배를 초과할 수 없다.\n건축물의 높이 제한 완화: 다음 계산식에 따라 산출된 높이 이하\n1＋(공개공지등 면적)/대지면적]×법 제60조에 따른 건축물의 높이 제한 기준",
        "note": null
      },
      {
        "article": "제36조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하려는 경우에는 다음 각 호의 사항을 모두 준수하여야 한다.\n맞벽 건축물의 층수: 5층 이하일 것",
        "note": null
      }
    ]
  }
])
