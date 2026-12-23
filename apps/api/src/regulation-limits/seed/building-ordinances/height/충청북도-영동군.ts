import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청북도 영동군",
    "ordinanceTitle": "영동군 군계획 조례",
    "officialId": "2171073",
    "promulgationNo": "3194",
    "effectiveFrom": "2026-09-28",
    "clauses": [
      {
        "article": "제32조",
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
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따른 경관지구안에서는 건축물의 높이ㆍ층수는 4층 또는 20미터를 초과할 수 없다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고한 구역안에서는 1.5배까지 건축할 수 있다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제32조",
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
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따른 경관지구안에서는 건축물의 높이ㆍ층수는 4층 또는 20미터를 초과할 수 없다. 다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고한 구역안에서는 1.5배까지 건축할 수 있다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제32조 단서",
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
          "manual": "경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고한 구역안에서는 1.5배까지 건축할 수 있다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "3/2",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "다만, 경관유지에 지장이 없다고 판단하여 군계획위원회의 심의를 거쳐 지정ㆍ공고한 구역안에서는 1.5배까지 건축할 수 있다.",
        "note": null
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
        "sourceText": "【별표 4】 □ 제2종일반주거지역안에서 건축할 수 있는 건축물(제29조제4호 관련)\n(평균 18층 이하 건축물에 한정한다)",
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
        "sourceText": "【별표 14】 □ 보전녹지지역안에서 건축할 수 있는 건축물(제29조제14호 관련)\n【4층 한정한다】",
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
        "sourceText": "【별표 15】 □ 생산녹지지역안에서 건축할 수 있는 건축물(제29조제15호 관련)\n【4층 이하의 건축물에 한정한다】",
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
        "sourceText": "【별표 16】 □ 자연녹지지역안에서 건축할 수 있는 건축물(제29조제16호 관련)\n【4층 이하의 건축물에 한정한다】",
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
        "sourceText": "【별표 17】 □ 보전관리지역안에서 건축할 수 있는 건축물(제29조제17호 관련)\n【4층 이하의 건축물에 한정한다】",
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
        "sourceText": "【별표 18】 □ 생산관리지역안에서 건축할 수 있는 건축물(제29조제18호 관련)\n【4층 이하의 건축물에 한정한다】",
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
        "sourceText": "【별표 22】 □ 자연취락지구안에서 건축할 수 있는 건축물(제29조제22호 관련)\n【4층 이하의 건축물에 한정한다】",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청북도 영동군",
    "ordinanceTitle": "영동군 건축 조례",
    "officialId": "2126733",
    "promulgationNo": "3186",
    "effectiveFrom": "2026-04-30",
    "clauses": [
      {
        "article": "제3조제7항제2호",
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
        "sourceText": "「녹색건축물 조성 지원법」제15조제2항의 기준에 적합한 건축물에 대한 완화 범위는 다음 각 호로 하며, 같은 법 제15조제3항에 따른 완화 기준은 국토교통부장관이 고시한 「건축물의 에너지절약설계기준」 별표 9에 따른다.\n법 제60조 및 제61조에 따른 건축물의 높이: 100분의 115 이하",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제28조제5항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다. \n[제4항에서 이동 ]\n건축물 높이의 제한 완화 : 다음 산식에 따라 산출된 높이 이하\n{1+[공개공지 등 면적－(공개공지등 설치 의무 면적, 의무대상이 아닌 경우 대지면적의 5퍼센트)÷대지면적]} × 법 제60조에 따른 높이 제한 기준",
        "note": null
      },
      {
        "article": "제33조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 기준에 적합하여야 한다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 따른다.\n건축물의 층수 : 5층 이하일 것",
        "note": null
      }
    ]
  }
])
