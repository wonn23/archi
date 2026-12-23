import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "울산광역시",
    "ordinanceTitle": "울산광역시 도시계획 조례",
    "officialId": "2120867",
    "promulgationNo": "3264",
    "effectiveFrom": "2026-04-09",
    "clauses": [
      {
        "article": "제35조제1항",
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
        "sourceText": "① 영 제72조제2항에 따라 시가지경관지구 안에서 건축하는 건축물의 높이는 2층 이상으로 하여야 한다. \n다만, 「울산광역시 문화유산 및 자연유산의 보존 및 활용에 관한 조례」 제42조에 따른 역사문화환경 보존지역은 예외로 한다. \n1. 삭제 \n2. 삭제 \n3. 삭제",
        "note": null
      },
      {
        "article": "제35조제1항 단서",
        "kind": "적용제외",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "시가지경관지구"
          ]
        },
        "condition": {
          "manual": "「울산광역시 문화유산 및 자연유산의 보존 및 활용에 관한 조례」 제42조에 따른 역사문화환경 보존지역은 예외로 한다."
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
        "sourceText": "다만, 「울산광역시 문화유산 및 자연유산의 보존 및 활용에 관한 조례」 제42조에 따른 역사문화환경 보존지역은 예외로 한다.",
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
        "sourceText": "[별표 3] 제1종 일반주거지역 안에서 건축할 수 있는 건축물(제29조제3호관련)\n「국토의 계획 및 이용에 관한 법률 시행령」별표 4 제2호에 따라 제1종 일반주거지역안에서 건축할 수 있는 건축물의 층수는 4층 이하로 한다.",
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
        "sourceText": "[별표 14] 보전녹지지역안에서 건축할 수 있는 건축물(제29조제14호 관련)\n4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표 15] 생산녹지지역안에서 건축할 수 있는 건축물(제29조제15호 관련)\n4층 이하의 건축물에 한한다",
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
        "sourceText": "[별표 16] 자연녹지지역안에서 건축할 수 있는 건축물(제29조제16호 관련)\n4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 17] 보전관리지역안에서 건축할 수 있는 건축물(제29조제17호관련)\n4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표 18] 생산관리지역안에서 건축할 수 있는 건축물(제29조제18호 관련)\n4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표 22] 자연취락지구안에서 건축할 수 있는 건축물(제29조제22호 관련)\n4층 이하의 건축물에 한한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "울산광역시",
    "ordinanceTitle": "울산광역시 건축 조례",
    "officialId": "2081597",
    "promulgationNo": "3181",
    "effectiveFrom": "2025-09-25",
    "clauses": [
      {
        "article": "제52조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 할 경우에는 다음 각 호의 모든 기준에 적합하게 건축하여야 한다. 다만, 제1항제2호의 경우 해당 지역에 적용되는 맞벽건축 기준을 따로 정한 경우에는 그에 따른다.\n건축물의 층수: 5층 이하일 것",
        "note": null
      },
      {
        "article": "제57조제3항제2호",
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
        "sourceText": "삭제\n건축물 높이제한 완화: [ 1+(공개공지등 면적 ÷ 대지면적) ] × 법 제60조에 따른 높이제한 기준",
        "note": null
      }
    ]
  }
])
