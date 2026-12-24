import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 무안군",
    "ordinanceTitle": "무안군 관리계획 조례",
    "officialId": "2164393",
    "promulgationNo": "3083",
    "effectiveFrom": "2026-08-18",
    "clauses": [
      {
        "article": "제33조",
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
        "article": "제33조",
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
        "article": "제33조 예외1",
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
        "article": "제33조 예외1",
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
        "sourceText": "【별표 3】 제1종일반주거지역 안에서 건축할 수 있는 건축물(제28조제3호 관련)\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 14】\n보전녹지지역 안에서 건축할 수 있는 건축물(제28조제14호 관련) (4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 15】\n생산녹지지역 안에서 건축할 수 있는 건축물(제28조제15호 관련) (4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 16】\n자연녹지지역 안에서 건축할 수 있는 건축물(제28조제16호 관련) (4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 17】 보전관리지역 안에서 건축할 수 있는 건축물(제28조제17호 관련)\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 18】 생산관리지역 안에서 건축할 수 있는 건축물(제28조제18호 관련)\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 19】 계획관리지역 안에서 건축할 수 없는 건축물(제28조제19호 관련)\n1. 4층을 초과하는 모든 건축물",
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
        "sourceText": "【별표 22】 자연취락지구 안에서 건축할 수 있는 건축물(제28조제22호 관련)\n(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 무안군",
    "ordinanceTitle": "무안군 건축 조례",
    "officialId": "1897705",
    "promulgationNo": "2988",
    "effectiveFrom": "2025-04-07",
    "clauses": [
      {
        "article": "제30조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다.\n건축물높이의 제한 완화 : 다음 산식에 따라 산출된 높이 이하\n[1＋(공개공지등 면적)/대지면적] × 법 제60조에 따른 높이제한 기준",
        "note": null
      },
      {
        "article": "제37조제1호",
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
        "sourceText": "군수가 도시관리를 위하여 법 제60조제2항에 따라 건축물의 최고높이는 다음 각 호에서 정하는 바에 따라 정하여야 한다.\n일단의 가로구역의 면적은 3만제곱미터를 초과할 수 없다.",
        "note": null
      },
      {
        "article": "제37조제2호",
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
        "sourceText": "군수가 도시관리를 위하여 법 제60조제2항에 따라 건축물의 최고높이는 다음 각 호에서 정하는 바에 따라 정하여야 한다.\n상업지역·미관지구 및 군수가 도시경관 조성을 위하여 필요하다고 인정하는 구역 안에서의 가로구역(해당 지역·지구가 속해 있는 가로구역을 포함한다)별 건축물의 최고높이는 군수가 지정·공고한다. 이 경우 사전에 지정하고자 하는 내용을 주민에게 공람한 후 위원회 심의를 거쳐야 한다.",
        "note": "높이 값은 따로 지정·공고하거나 다른 계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제37조제3호",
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
        "sourceText": "군수가 도시관리를 위하여 법 제60조제2항에 따라 건축물의 최고높이는 다음 각 호에서 정하는 바에 따라 정하여야 한다.\n가로구역별 건축물의 최고높이가 지정·공고되지 않은 지구단위계획구역·도시환경정비구역 및 재정비촉진지구 안에서의 건축물의 최고높이는 다음 각 목의 기준에 따른다.\n가. 지구단위계획구역 안에서의 건축물의 최고높이는 해당 구역안의 건축계획에서 정하는 기준에 따른다.\n나. 재정비촉진지구 안에서의 건축물의 최고높이는「도시재정비 촉진을 위한 특별법」제12조에 따른 재정비촉진계획에서 정하는 기준에 따른다.",
        "note": "높이 값은 따로 지정·공고하거나 다른 계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제37조제4호",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제1항 단서"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "군수가 도시관리를 위하여 법 제60조제2항에 따라 건축물의 최고높이는 다음 각 호에서 정하는 바에 따라 정하여야 한다.\n가로구역별 건축물의 최고높이를 완화하여 적용할 필요가 있다고 판단되는 대지에 대하여는 법 제60조제1항 단서규정에 따라 영 제82조에서 정하는 바에 따라 위원회의 심의를 거쳐 최고높이를 완화하여 적용할 수 있다.",
        "note": null
      }
    ]
  }
])
