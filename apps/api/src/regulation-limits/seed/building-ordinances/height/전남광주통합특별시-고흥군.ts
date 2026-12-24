import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 고흥군",
    "ordinanceTitle": "고흥군 군계획 조례",
    "officialId": "2157245",
    "promulgationNo": "3256",
    "effectiveFrom": "2026-08-24",
    "clauses": [
      {
        "article": "제35조 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제35조제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구: 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제35조제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구: 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제35조제2호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구: 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제35조제2호",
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
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구안에서 건축하는 건축물의 높이ㆍ층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고하는 구역안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구: 5층 또는 20미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제28조제3호 관련)\n※ [4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다)의 건축물만 해당한다.]",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 3 예외1",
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제28조제3호 관련)\n※ [4층 이하(「주택법 시행령」 제10조제1항제2호에 따른 단지형 연립주택 및 같은 항 제3호에 따른 단지형 다세대주택인 경우에는 5층 이하를 말하며, 단지형 연립주택의 1층 전부를 필로티 구조로 하여 주차장으로 사용하는 경우에는 필로티 부분을 층수에서 제외하고, 단지형 다세대주택의 1층 바닥면적의 2분의 1 이상을 필로티 구조로 하여 주차장으로 사용하고 나머지 부분을 주택 외의 용도로 쓰는 경우에는 해당 층을 층수에서 제외한다)의 건축물만 해당한다.]",
        "note": null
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
        "sourceText": "【별표 14】 보전녹지지역안에서 건축할 수 있는 건축물(제28조제14호와 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "【별표 15】 생산녹지지역안에서 건축할 수 있는 건축물(제28조제15호와 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "【별표 16】 자연녹지지역안에서 건축할 수 있는 건축물(제28조제16호와 관련)\n※ 4층 이하의 건축물에 한한다",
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
        "sourceText": "【별표 17】 보전관리지역안에서 건축할 수 있는 건축물(제28조제17호와 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "【별표 18】 생산관리지역안에서 건축할 수 있는 건축물(제28조제18호와 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "【별표 19】 계획관리지역안에서 건축할 수 없는 건축물(제28조제19호와 관련)\n가. 4층을 초과하는 모든 건축물",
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
        "sourceText": "【별표 22】 자연취락지구안에서 건축할 수 있는 건축물(제28조제22호 관련)\n※ 4층 이하의 건축물에 한한다",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 23",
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
        "sourceText": "【별표 23】 관리지역안에서 건축할 수 있는 건축물자연취락지구안에서 건축할 수 있는 건축물(제28조제23호 관련)\n※ 시행령 및 우리 군 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한하며, 휴게음식점 · 일반음식점 · 숙박시설은 별표 24에서 규정한 지역에 설치하는 것에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 고흥군",
    "ordinanceTitle": "고흥군 건축 조례",
    "officialId": "2157707",
    "promulgationNo": "3256",
    "effectiveFrom": "2026-08-24",
    "clauses": [
      {
        "article": "제17조제4항",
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
        "sourceText": "영 제6조제2항제3호에 따라 방재지구의 대지에 건축하는 건축물로서 재해예방을 위한 조치가 필요한 경우 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140 이하의 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제19조",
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
        "sourceText": "법 제8조에 따라 영 제6조의5 제1항의 구조로 건축하는 공동주택의 경우에는 법 제56조ㆍ제60조 및 제61조에 따른 기준을 100분의120까지 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제41조제3항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다.\n건축물의 높이제한 완화: 법 제60조의 규정에 의한 당해 건축물에 적용되는 높이제한의 1.2배이하",
        "note": null
      }
    ]
  }
])
