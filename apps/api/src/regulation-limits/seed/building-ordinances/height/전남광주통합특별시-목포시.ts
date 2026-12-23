import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 목포시",
    "ordinanceTitle": "목포시 도시계획 조례",
    "officialId": "2099295",
    "promulgationNo": "3999",
    "effectiveFrom": "2025-12-29",
    "clauses": [
      {
        "article": "제34조제1항 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.",
        "note": null
      },
      {
        "article": "제34조제1항제4호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이·층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n시가지경관지구 : 2층 이상",
        "note": null
      },
      {
        "article": "제34조제1항제5호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이·층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제34조제1항제5호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이·층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n자연경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제34조제1항제6호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이·층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제34조제1항제6호",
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
        "sourceText": "영 제72조제2항에 따라 경관지구 안에서 건축하는 건축물의 높이·층수는 다음 각 호와 같다. 다만, 경관유지에 지장이 없다고 판단하여 시도시계획위원회의 심의를 거쳐 지정·공고하는 구역 안에서는 각 호의 높이의 1.5배까지 건축할 수 있다.\n특화경관지구 : 3층 또는 12미터 이하",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 목포시",
    "ordinanceTitle": "목포시 건축 조례",
    "officialId": "2100691",
    "promulgationNo": "4010",
    "effectiveFrom": "2025-12-29",
    "clauses": [
      {
        "article": "제3조제6항제2호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "녹색건축물 조성 지원법 제15조"
        ],
        "scope": null,
        "condition": {
          "manual": "녹색건축 인증·에너지효율 등 녹색건축물 완화 대상인 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "23/20",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "「녹색건축물 조성 지원법」 제15조제2항 및 영 제11조제1항의 기준에 적합한 건축물에 대한 최대 완화 범위는 다음 각 호로 하며, 같은 법 제15조제3항에 따른 완화 기준은 국토교통부장관이 고시한 「건축물의 에너지절약 설계기준」 별표 9의 완화기준에 따른다.\n법 제56조 및 제60조에 따른 건축물의 용적률 및 건축물의 높이 제한은 100분의 115 이하",
        "note": null
      },
      {
        "article": "제4조의2",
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
        "sourceText": "법 제8조 및 영 제6조의3에 따라 리모델링이 용이한 구조의 공동주택을 건축하는 경우에는 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 120의 비율로 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경정비법」 제4조에 따라 정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 따른다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제34조제2항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 용적률 및 높이제한 등 건축기준은 다음 각 호에서 정하는 범위 안에서 완화한다.\n법 제60조에 따른 도로 폭에 따른 높이 제한 : 대지면적을 기준으로 공개공지로 제공한 비율을 해당 건축물 높이 제한 기준에 가산한 비율 이하로 하되 해당 건축물에 적용되는 높이 기준의 1.2배를 초과할 수 없다.",
        "note": null
      }
    ]
  }
])
