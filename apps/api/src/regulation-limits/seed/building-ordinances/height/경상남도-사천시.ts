import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "경상남도 사천시",
    "ordinanceTitle": "사천시 건축조례",
    "officialId": "2177359",
    "promulgationNo": "2349",
    "effectiveFrom": "2026-10-08",
    "clauses": [
      {
        "article": "제15조의2제1항",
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
        "sourceText": "「녹색건축물 조성 지원법」제15조제3항에 따른 건축 완화기준은 법 제56조 및 제60조에 따른 건축물의 용적률 및 높이의 100분의 115 이하로 한다.",
        "note": null
      },
      {
        "article": "제15조제3항",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조"
        ],
        "scope": null,
        "condition": {
          "manual": "영 제6조의2제1항에 따라 완화여부 및 적용 범위를 정함에 있어 시장은 해당지역에 적용되는 법 제55조, 제56조, 제60조, 제61조에서 정하는 기준의 100분의 140 이하의 범위로 한다."
        },
        "effect": {
          "relaxation": {
            "maxRatio": "7/5",
            "formula": null
          }
        },
        "obligation": "필수",
        "sourceText": "영 제6조의2제1항에 따라 완화여부 및 적용 범위를 정함에 있어 시장은 해당지역에 적용되는 법 제55조, 제56조, 제60조, 제61조에서 정하는 기준의 100분의 140 이하의 범위로 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제16조의2",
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
            "maxRatio": "11/10",
            "formula": null
          }
        },
        "obligation": "재량",
        "sourceText": "법 제8조 및 영 제6조의5에 따라 공동주택을 리모델링이 쉬운 구조로 하여 건축허가를 신청하면 법 제56조ㆍ제60조 및 제61조제2항에 따른 기준을 100분의 110의 비율로 완화하여 적용할 수 있다. 다만,「국토의 계획 및 이용에 관한 법률」 제50조에 따라 지구단위계획이 결정되었거나 「도시 및 주거환경 정비법」제4조에 따라 정비계획이 수립된 경우에는 그 결정 및 수립된 계획에 따라야 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제34조제2항제3호",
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
          "maxFloors": "10"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따라 맞벽이 가능한 건축물의 규모는 맞벽한 것을 기준으로 다음 각 호의 기준에 모두 적합하여야 한다.\n10층 이하의 맞벽건축물",
        "note": null
      },
      {
        "article": "제37조",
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
          "maxHeightToDistanceRatio": "3/1"
        },
        "obligation": "필수",
        "sourceText": "「전통시장 및 상점가 육성을 위한 특별법」제53조 및 같은 법 시행령 제31조에 따라 일반주거지역 및 준주거지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물을 건축하는 경우에는 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 인접대지경계선까지의 수평거리의 3배 이하로 건축하여야 한다.",
        "note": "일반주거·준주거·준공업지역의 시장정비사업에만 적용"
      },
      {
        "article": "제38조제3항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 공개공지등을 설치하는 경우에는 건축기준을 다음과 같이 완화하여 적용한다..\n법 제60조에 따라 높이제한은 당해 건축물에 적용하는 높이 기준의 1.2배 이하",
        "note": null
      }
    ]
  }
])
