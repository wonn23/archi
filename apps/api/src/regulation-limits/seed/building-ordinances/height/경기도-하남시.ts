import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경기도 하남시",
    "ordinanceTitle": "하남시 도시계획 조례",
    "officialId": "2173845",
    "promulgationNo": "2544",
    "effectiveFrom": "2026-10-01",
    "clauses": [
      {
        "article": "제37조제1호",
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
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이ㆍ층수는 다음 각 호의 1과 같다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제1호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이ㆍ층수는 다음 각 호의 1과 같다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제2호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이ㆍ층수는 다음 각 호의 1과 같다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제2호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이ㆍ층수는 다음 각 호의 1과 같다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제37조제3호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서의 건축물의 높이ㆍ층수는 다음 각 호의 1과 같다.\n시가지경관지구 : 2층 이상",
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
        "sourceText": "【별표 3】 제1종일반주거지역안에서 건축할 수 있는 건축물(제30조제3호 관련)\n도시계획조례가 정하는 바에 따라 건축할 수 있는 건축물(4층 이하의 건축물로 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 11",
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
        "sourceText": "【별표 11】 보전녹지지역안에서 건축할 수 있는 건축물(제30조제11호 관련)\n도시계획조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 12",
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
        "sourceText": "【별표 12】 생산녹지지역에서 건축할 수 있는 건축물(제30조제12호 관련)\n도시계획조례가 정하는 바에 따라 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 13",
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
        "sourceText": "【별표 13】 자연녹지지역안에서 건축할 수 있는 건축물(제30조제13호 관련)\n도시계획조례가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한정한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경기도 하남시",
    "ordinanceTitle": "하남시 건축 조례",
    "officialId": "2076419",
    "promulgationNo": "2464",
    "effectiveFrom": "2025-10-02",
    "clauses": [
      {
        "article": "제27조제5항제2호",
        "kind": "미구조화",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제27조의2제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "공개공지를 설치한 건축물에 영 제27조의2제4항의 규정에 의하여 용적률 등 건축기준은 다음 각호에서 정하는 바에 따라 영 같은 조 같은 항의 범위이내에서 완화 적용할 수 있다.\n법 제60조의 규정에 의한 도로 폭에 의한 높이제한기준 :［1＋{공개공지 등 면적-(공개공지 등 설치의무 면적, 의무대상이 아닌 경우 대지면적의 5퍼센트)}/대지면적 ]× 법 제60조의 규정에 의한 높이 제한 기준 이하로 한다.",
        "note": "완화 산식이 그림으로 들어 있어 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제32조제2항제3호",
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
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따른 맞벽건축의 기준은 다음 각 호와 같다.\n층수는 4층 이하로 한다.",
        "note": null
      }
    ]
  }
])
