import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "전남광주통합특별시 순천시",
    "ordinanceTitle": "순천시 도시계획 조례",
    "officialId": "2139799",
    "promulgationNo": "2903",
    "effectiveFrom": "2026-07-01",
    "clauses": [
      {
        "article": "제37조 단서",
        "kind": "적용제외",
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
          "manual": "시 도시계획위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다."
        },
        "effect": {
          "notApplied": [
            "최고높이"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 시 도시계획위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
        "note": null
      },
      {
        "article": "제37조 예외1",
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
          "manual": "녹지지역 및 주거지역"
        },
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구 안에서 건축하는 건축물의 높이는 처마기준으로 녹지지역 및 주거지역은 12미터 이하, 상업지역은 20미터 이하로 한다. 다만, 시 도시계획위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
        "note": "처마 높이 기준"
      },
      {
        "article": "제37조 예외2",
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
          "manual": "상업지역"
        },
        "effect": {
          "maxHeightM": "20"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항의 규정에 의하여 경관지구 안에서 건축하는 건축물의 높이는 처마기준으로 녹지지역 및 주거지역은 12미터 이하, 상업지역은 20미터 이하로 한다. 다만, 시 도시계획위원회의 심의를 거쳐 경관유지에 지장이 없다고 인정하는 경우에는 그러하지 아니하다.",
        "note": "처마 높이 기준"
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
        "sourceText": "[별표 3] 제1종일반주거지역 안에서 건축할 수 있는 건축물(제30조제3호 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표4] 제2종일반주거지역 안에서 건축할 수 있는 건축물\n※ 평균 18층 이하의 건축물에 한한다. [공동주택의 경우 평균층수는 지상층 연면적의 합계(별동의 부대복리시설 제외)를 기준면적(각 동의 지상 연면적을 당해 동의 층수로 나눈 면적의 합계)으로 나누어 환산한 층수를 말한다]",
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
        "sourceText": "[별표14] 보전녹지지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표 15] 생산녹지지역 안에서 건축할 수 있는 건축물(제30조제15호 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표16] 자연녹지지역 안에서 건축할 수 있는 건축물(제30조제16호 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "[별표17] 보전관리지역 안에서 건축할 수 있는 건축물(제30조제17호 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "〔별표18〕 생산관리지역 안에서 건축할 수 있는 건축물(제30조제18호 관련)\n※ 4층 이하의 건축물에 한한다.",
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
        "sourceText": "〔별표 22〕 자연취락지구 안에서 건축할 수 있는 건축물(제30조제22호 관련)\n※ 4층 이하의 건축물에 한한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "전남광주통합특별시 순천시",
    "ordinanceTitle": "순천시 건축 조례",
    "officialId": "2139759",
    "promulgationNo": "2903",
    "effectiveFrom": "2026-07-01",
    "clauses": [
      {
        "article": "제3조제4항",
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
        "sourceText": "「건축법 시행령」(이하 \"영\"이라 한다) 제6조 제2항 제3호에 따라 방재지구의 대지에 건축하는 건축물로서 재해예방을 위한 조치가 필요한 경우 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140 이하의 범위에서 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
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
        "sourceText": "「녹색건축물 조성 지원법」제15조 및 「녹색건축물 조성 지원법 시행령」제11조에 따른 녹색건축물에 대하여는 다음 각 호의 범위에서 건축기준을 완화하여 적용하며, 완화적용의 산정 및 신청방법은 국토교통부장관이 고시한 「건축물의 에너지절약 설계기준」제16조부터 제18조까지의 규정에 따른다.\n법 제60조 및 제61조에 따른 건축물의 높이: 100분의 115이하",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제4조",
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
        "sourceText": "법 제8조 및 영 제6조의5에 따라 리모델링이 쉬운 구조의 공동주택을 건축하는 경우에는 법 제56조ㆍ제60조 및 제61조에 따른 기준을 100분의120까지 완화하여 적용할 수 있다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제33조제3항제2호",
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
        "sourceText": "영 제27조의2 제4항에 따라 용적률 및 높이제한 등 건축기준은 다음 각호에서 정하는 범위에서 완화 한다.\n법 제60조에 따른 높이제한 : 대지면적을 기준으로 공개공지로 제공한 비율을 당해건축물 높이제한 기준에 가산한 비율 이하로 하되 당해건축물에 적용되는 높이 기준의 1.2배를 초과할 수 없다.",
        "note": null
      }
    ]
  }
])
