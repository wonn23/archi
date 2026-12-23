import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상남도 함양군",
    "ordinanceTitle": "함양군 군계획 조례",
    "officialId": "2162351",
    "promulgationNo": "2835",
    "effectiveFrom": "2026-08-06",
    "clauses": [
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
        "sourceText": "[별표 3] 제1종일반주거지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다",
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
        "sourceText": "[별표 4] 제2종일반주거지역 안에서 건축할 수 있는 건축물\n※ 18층 이하(2개 이상의 건축물을 함께 건축하는 경우에는 그 건축물의 평균 층수가 18층 이하인 경우를 말한다. 이 경우 “평균층수”란 동별 아파트의 지상 연면적을 각 동의 층수로 나눈 면적의 합계를 말한다.)의 건축물에 한정한다.",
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
        "sourceText": "[별표 14] 보전녹지지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 15] 생산녹지지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 16] 자연녹지지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 17] 보전관리지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 18] 생산관리지역 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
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
        "sourceText": "[별표 22] 자연취락지구 안에서 건축할 수 있는 건축물\n※ 4층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "경상남도 함양군",
    "ordinanceTitle": "함양군 건축 조례",
    "officialId": "1921639",
    "promulgationNo": "2721",
    "effectiveFrom": "2024-04-17",
    "clauses": [
      {
        "article": "제14조의2제1항",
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
        "sourceText": "「녹색건축물 조성 지원법」제15조제3항에 따른 건축 완화기준은 법 제56조 및 제60조에 따른 건축물의 용적률 및 높이를 100분의 115 이하로 한다.",
        "note": null
      },
      {
        "article": "제14조제3항",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제6조제2항제3호에 따라 완화여부 및 적용 범위를 정함에 있어 군수는 해당지역에 적용되는 법 제55조부터 제56조까지 및 제 60조부터 제61조까지에서 정하는 기준의 100분의 140 이하의 범위로 한다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "7/5",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "영 제6조제2항제3호에 따라 완화여부 및 적용 범위를 정함에 있어 군수는 해당지역에 적용되는 법 제55조부터 제56조까지 및 제 60조부터 제61조까지에서 정하는 기준의 100분의 140 이하의 범위로 한다.",
        "note": "일조 등의 확보를 위한 높이 제한(법 제61조)에 대한 완화"
      },
      {
        "article": "제15조의2",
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
        "obligation": "필수",
        "sourceText": "법 제8조 및 영 제6조의5에 따른 공동주택의 리모델링의 경우에는 법 제56조, 제60조 및 제61조 기준을 100분의 120으로 완화하여 적용한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제31조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각호에서 정하는 범위 이내에서 완화하여 적용할 수 있다.\n법 제60조에 따른 높이제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제37조제2항제3호",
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
          "minFloors": "3",
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따라 맞벽 대상 건축물의 용도, 층수, 기타 기준은 다음 각 호의 기준에 적합하여야 한다.\n맞벽건축물의 층수는 3층 이상 5층 이하일 것",
        "note": null
      },
      {
        "article": "제39조의2제1항",
        "kind": "한도",
        "metric": "채광높이비율",
        "delegatedBy": [
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조"
        ],
        "scope": {
          "buildingUses": [
            "시장정비사업복합형상가"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightToDistanceRatio": "4/1"
        },
        "obligation": "필수",
        "sourceText": "①「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 시장정비 사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 4배 이하로 한다.",
        "note": null
      },
      {
        "article": "제39조의2제2항",
        "kind": "절차",
        "metric": "채광높이비율",
        "delegatedBy": [
          "전통시장 및 상점가 육성을 위한 특별법 시행령 제31조"
        ],
        "scope": {
          "buildingUses": [
            "시장정비사업복합형상가"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "② 제1항에 따른 건축물의 높이제한 완화가 주변의 경관·미관·일조·채광 및 통풍 등에 미치는 영향이 크다고 군수가 인정하는 경우에는 건축위원회의 심의를 거쳐 높이 제한을 조정할 수 있다.\n[조항 신설 2021. 6. 17.]",
        "note": null
      }
    ]
  }
])
