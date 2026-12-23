import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 장흥군",
    "ordinanceTitle": "장흥군 관리계획 조례",
    "officialId": "2159237",
    "promulgationNo": "2853",
    "effectiveFrom": "2026-08-10",
    "clauses": [
      {
        "article": "제38조",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 층수는 3층 이하로 하고 높이는 12미터 이하까지로 건축할 수 있다. 다만, 경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 층수 5층 이하ㆍ높이 20미터 이하까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제38조",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 층수는 3층 이하로 하고 높이는 12미터 이하까지로 건축할 수 있다. 다만, 경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 층수 5층 이하ㆍ높이 20미터 이하까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제38조 예외1",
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
          "manual": "경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안"
        },
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "재량",
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 층수는 3층 이하로 하고 높이는 12미터 이하까지로 건축할 수 있다. 다만, 경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 층수 5층 이하ㆍ높이 20미터 이하까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제38조 예외1",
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
          "manual": "경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안"
        },
        "effect": {
          "maxHeightM": "20"
        },
        "obligation": "재량",
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 층수는 3층 이하로 하고 높이는 12미터 이하까지로 건축할 수 있다. 다만, 경관유지에 지장이 없다고 판단하여 위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 층수 5층 이하ㆍ높이 20미터 이하까지 건축할 수 있다.",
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
        "sourceText": "【별표 3】\n제1종일반주거지역 안에서 건축할 수 있는 건축물 (4층 이하의 건축물에 한정한다) (제32조제3호 관련)",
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
          "maxFloors": "12"
        },
        "obligation": "필수",
        "sourceText": "【별표 4】\n제2종일반주거지역 안에서 건축할 수 있는 건축물 (12층이하의 건축물에 한정한다) (제32조제4호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 5",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제5호"
        ],
        "scope": {
          "zones": [
            "제3종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "12"
        },
        "obligation": "필수",
        "sourceText": "【별표 5】\n제3종일반주거지역 안에서 건축할 수 있는 건축물(12층 이하의 건축물에 한정한다) (제32조제5호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 8",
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
        "sourceText": "【별표 8】\n보전녹지지역 안에서 건축할 수 있는 건축물 (4층 이하의 건축물에 한정한다) (제32조제8호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 9",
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
        "sourceText": "【별표 9】\n생산녹지지역 안에서 건축할 수 있는 건축물 (4층 이하의 건축물에 한정한다) (제32조제9호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 10",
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
        "sourceText": "【별표 10】\n자연녹지지역 안에서 건축할 수 있는 건축물 (4층 이하의 건축물에 한정한다) (제32조제10호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 11",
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
        "sourceText": "【별표 11】\n보전관리지역 안에서 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다) (제32조제11호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 12",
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
        "sourceText": "【별표 12】\n생산관리지역 안에서 건축할 수 있는 건축물 (4층 이하의 건축물에 한정한다) (제32조제12호 관련)",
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
        "sourceText": "【별표 22】\n자연취락지구 안에서 건축할 수 있는 건축물 (4층 이하의 \n건축물에 한정한다) (제32조제15호 관련)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 장흥군",
    "ordinanceTitle": "장흥군 건축 조례",
    "officialId": "2159333",
    "promulgationNo": "2853",
    "effectiveFrom": "2026-08-10",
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
        "obligation": "재량",
        "sourceText": "영 제6조제2항제3호에 따라 방재지구 및 붕괴위험지역의 대지에 건축하는 건축물로서 재해예방을 위한 조치가 필요한 경우 법 제55조, 제56조, 제60조 및 제61조에 따른 기준은 각각 해당 기준의 100분의 140 이하로 가산한 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제34조제3항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 용적률 등 건축기준을 완화ㆍ적용할 수 있는 범위는 다음 각 호와 같다.\n법 제60조에 따른 높이제한은 해당 건축물에 적용하는 높이기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제42조제2항제3호다목",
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
        "sourceText": "영 제81조제1항에 따른 지역에서 맞벽건축을 하고자 하는 경우 맞벽 대상 건축물의 용도, 맞벽건축물의 수 및 층수 등은 다음 각 호와 같다.\n15미터 이상 도로에 접한 대지 내 맞벽건축\n층수 : 맞벽되는 부분의 층수가 5층 이하로 할 것",
        "note": null
      }
    ]
  }
])
