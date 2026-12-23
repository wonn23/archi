import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 신안군",
    "ordinanceTitle": "신안군 도시계획 조례",
    "officialId": "2164649",
    "promulgationNo": "2884",
    "effectiveFrom": "2026-08-14",
    "clauses": [
      {
        "article": "제32조",
        "kind": "위임",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제1항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구에의 건폐ㆍ용적률, 건축물의높이, 규모 및 건축물의 형태 등 건축제한은 법 제49조 지구단위계획에 따른다.",
        "note": "높이는 지구단위계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제34조",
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
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 3층 이하 또는 12미터 이하로 한다. 다만, 경관유지에 지장이 없다고 판단하여 군 계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 1.5배까지 건축할 수 있다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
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
            "경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구에서 건축하는 건축물의 높이ㆍ층수는 3층 이하 또는 12미터 이하로 한다. 다만, 경관유지에 지장이 없다고 판단하여 군 계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 1.5배까지 건축할 수 있다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제34조 단서",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": {
          "manual": "경관유지에 지장이 없다고 판단하여 군 계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 군 계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 1.5배까지 건축할 수 있다.",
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
        "sourceText": "[별표 3] 제1종 일반주거지역안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제3호 관련)\n(4층 이하의 건축물에 한한다.)",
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
          "maxFloors": "15"
        },
        "obligation": "필수",
        "sourceText": "[별표 4] 제2종 일반주거지역안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제4호 관련)\n(15층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제14호 관련)\n(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제15호 관련)\n(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제16호 관련)\n(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 17] 보전관리지역안에서 건축할 수 있는 건축물 (제30조제17호 관련)\n(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 18] 생산관리지역안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제71조제1항제18호 관련)\n(4층 이하의 건축물에 한한다.)",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물 (국토의 계획 및 이용에 관한 법률시행령 제78조 관련)\n(4층 이하의 건축물에 한한다.)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 신안군",
    "ordinanceTitle": "신안군 건축 조례",
    "officialId": "2106005",
    "promulgationNo": "2855",
    "effectiveFrom": "2025-12-30",
    "clauses": [
      {
        "article": "제11조의2",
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
        "sourceText": "법 제8조 및 영 제6조의5제2항에 따라 리모델링이 쉬운 구조로 공동주택의 건축허가를 신청하는 경우에는 법 제56조, 제60조 및 제61조에 따른 기준을 100분의 120 이하의 범위에서 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경 정비법」 제4조에 따라 도시환경정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 따른다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제21조제3항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 건축물의 대지에 공개공지등을 설치하는 경우 건축기준을 다음 각 호의 범위에서 완화하여 적용할 수 있다.\n법 제60에 따른 높이 제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제27조제2항제3호",
        "kind": "미구조화",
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
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따른 맞벽건축 기준은 다음 각 호와 같다.\n건축물의 층수: 층수가 같을 것",
        "note": "맞벽 건축물의 층수가 같아야 한다는 기준(층수 값 없음)"
      }
    ]
  }
])
