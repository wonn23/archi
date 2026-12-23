import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "대구광역시 군위군",
    "ordinanceTitle": "대구광역시 군위군 건축 조례",
    "officialId": "2117707",
    "promulgationNo": "2349",
    "effectiveFrom": "2026-03-30",
    "clauses": [
      {
        "article": "제13조제4항",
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
        "sourceText": "영 제6조제2항제3호나목에서 방재지구ㆍ붕괴위험지역에 적용되는 법 제55조, 제56조, 제60조 및 제61조에 따라 조례로 정하는 비율은 100분의 140으로 한다.",
        "note": "법 제60조와 제61조의 높이 제한에 함께 적용"
      },
      {
        "article": "제27조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따라 완화하여 적용할 수 있는 건축기준은 다음 각 호와 같다.\n법 제60조에 따른 높이 제한은 해당 건축물에 적용되는 높이기준의 1.2배 이하",
        "note": null
      },
      {
        "article": "제30조제2항제2호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽 건축의 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 당해구역에서 정한 건축기준에 의한다.\n건축물의 수 : 2동 이하로 맞벽 되는 부분이 5층 이하일 것",
        "note": null
      }
    ]
  }
])
