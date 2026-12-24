import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "충청북도 음성군",
    "ordinanceTitle": "음성군 군계획 조례",
    "officialId": "2194533",
    "promulgationNo": "3231",
    "effectiveFrom": "2026-12-15",
    "clauses": [
      {
        "article": "제38조",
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
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서의 건축물의 높이ㆍ층수는 4층 또는 20미터를 초과할 수 없다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제38조",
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
        "sourceText": "영 제72조제2항에 따른 경관지구 안에서의 건축물의 높이ㆍ층수는 4층 또는 20미터를 초과할 수 없다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제63조",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 제78조제5항"
        ],
        "scope": {
          "zones": [
            "녹지지역",
            "관리지역"
          ],
          "buildingUses": [
            "창고시설"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "법 제78조제5항에 따라 녹지지역, 관리지역에서의 창고는 4층 이하로 제한한다.",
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
        "sourceText": "【별표 3】 제1종일반주거지역 안에서 건축할 수 있는 건축물 ※「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 14】 보전녹지지역 안에서 건축할 수 있는 건축물 ※「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 15】 생산녹지지역 안에서 건축할 수 있는 건축물\n※「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물 (4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 16】 자연녹지지역 안에서 건축할 수 있는 건축물\n※ 「음성군 군계획 조례」가 정하는 바에 의하여 건축할 수 있는 건축물(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 17】 보전관리지역 안에서 건축할 수 있는 건축물 ※「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 18】 생산관리지역 안에서 건축할 수 있는 건축물 ※「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물\n(4층 이하의 건축물에 한한다)",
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
        "sourceText": "【별표 19】 계획관리지역 안에서 건축할 수 없는 건축물 ※ 「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 없는 건축물\n가. 4층을 초과하는 모든 건축물",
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
        "sourceText": "【별표 22】 자연취락지구 안에서 건축할 수 있는 건축물\n※ 「음성군 군계획 조례」가 정하는 바에 따라 건축할 수 있는 건축물 (4층 이하의 건축물에 한한다)",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "충청북도 음성군",
    "ordinanceTitle": "음성군 건축 조례",
    "officialId": "2080465",
    "promulgationNo": "3084",
    "effectiveFrom": "2025-10-02",
    "clauses": [
      {
        "article": "제14조제4항",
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
        "obligation": "필수",
        "sourceText": "영 제6조제2항제3호나목에 따라 해당 지역에 적용되는 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140이하로 적용한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제16조",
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
        "sourceText": "법 제8조 및 영 제6조의5제2항에 따라 리모델링이 용이한 구조의 공동주택을 건축하는 경우에는 법 제56조ㆍ제60조 및 제61조에 따른 기준을 100분의 120의 비율로 완화하여 적용할 수 있다. 다만, 「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경 정비법」 제4조에 따라 정비 계획이 수립된 경우에는 그 결정 및 수립된 계획에 의하여야 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제31조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 기준에 적합하여야 한다.\n맞벽 건축물의 층수: 5층 이하",
        "note": null
      },
      {
        "article": "제35조제3항제2호",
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
        "sourceText": "법 제43조제2항 및 영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다\n건축물의 높이제한 완화: 다음 계산식에 따라 산출된 높이 기준 이하. 다만, 산출된 높이는 법 제60조의 높이제한 기준의 1.2배를 초과할 수 없다.[1＋{공개공지등 면적－(공개공지등 설치 의무면적, 의무대상이 아닌 경우 대지면적의 10퍼센트)}/대지면적] × 법 제60조에 따른 높이 제한 기준\n[본항개정 2019.7.5.]",
        "note": null
      }
    ]
  }
])
