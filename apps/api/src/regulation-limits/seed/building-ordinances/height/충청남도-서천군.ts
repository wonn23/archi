import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청남도 서천군",
    "ordinanceTitle": "서천군 도시계획 조례",
    "officialId": "2198199",
    "promulgationNo": "3110",
    "effectiveFrom": "2026-12-18",
    "clauses": [
      {
        "article": "제33조제2항제1호가목",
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
          "minFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이와 규모, 대지 안의 공지, 부속 건축물의 규모, 건축물 담장 또는 대문의 형태와 색채, 돌출하는 건축설비 등의 설치 제한과 금지에 관하여는 다음 각 호와 같다. \n건축물의 높이는 다음 각 목과 같다.\n시가지경관지구는 5층 이상으로 한다.",
        "note": null
      },
      {
        "article": "제33조제2항제1호나목",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이와 규모, 대지 안의 공지, 부속 건축물의 규모, 건축물 담장 또는 대문의 형태와 색채, 돌출하는 건축설비 등의 설치 제한과 금지에 관하여는 다음 각 호와 같다. \n건축물의 높이는 다음 각 목과 같다.\n특화경관지구는 3층 이하로 한다. 다만, 폭 20미터 이상의 도로에 연접한 대지인 경우에는 5층 이하로 한다.",
        "note": null
      },
      {
        "article": "제33조제2항제1호나목 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "특화경관지구"
          ]
        },
        "condition": {
          "fact": "ROAD_WIDTH_M",
          "op": "GTE",
          "value": "20"
        },
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이와 규모, 대지 안의 공지, 부속 건축물의 규모, 건축물 담장 또는 대문의 형태와 색채, 돌출하는 건축설비 등의 설치 제한과 금지에 관하여는 다음 각 호와 같다. \n건축물의 높이는 다음 각 목과 같다.\n특화경관지구는 3층 이하로 한다. 다만, 폭 20미터 이상의 도로에 연접한 대지인 경우에는 5층 이하로 한다.",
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
        "sourceText": "[별표 3] 제1종일반주거지역 안에서 건축할 수 있는 건축물(제28조제3호 관련)\n○ 영 별표 4 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 14] 보전녹지지역 안에서 건축할 수 있는 건축물(제28조제14호 관련)\n○ 영 별표 15 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 축물에 한한다)",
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
        "sourceText": "[별표 15] 생산녹지지역 안에서 건축할 수 있는 건축물(제28조제15호 관련)\n○ 영 별표 16 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물(제28조제16호 관련)\n○ 영 별표 17 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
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
        "sourceText": "[별표 17] 보전관리지역 안에서 건축할 수 있는 건축물(제28조제17호 관련)\n○ 영 별표 18 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 18] 생산관리지역 안에서 건축할 수 있는 건축물(제28조제18호 관련)\n○ 영 별표 19 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "[별표 22] 자연취락지구 안에서 건축할 수 있는 건축물(제28조제22호 관련)\n○ 영 별표 23 및 조례에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청남도 서천군",
    "ordinanceTitle": "서천군 건축 조례",
    "officialId": "2159513",
    "promulgationNo": "3079",
    "effectiveFrom": "2026-08-11",
    "clauses": [
      {
        "article": "제36조제2항제2호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽대상 건축물의 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 따른다.\n건축물의 수 및 층수: 수는 제한하지 않으며 층수는 5층 이하로 할 것",
        "note": null
      },
      {
        "article": "제39조제3항제2호",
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
        "sourceText": "용적률 등 건축기준은 영 제27조의2제4항의 범위에서 다음 각 호에서 정하는 바에 따라 완화 적용할 수 있다.\n법 제60조에 따른 높이제한: 높이제한 기준 × [1 + (공개공지등으로 제공한 면적 ÷ 대지면적)]",
        "note": null
      }
    ]
  }
])
