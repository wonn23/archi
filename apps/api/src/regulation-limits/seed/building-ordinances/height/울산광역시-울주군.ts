import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "울산광역시 울주군",
    "ordinanceTitle": "울산광역시 울주군 건축 조례",
    "officialId": "2079721",
    "promulgationNo": "1686",
    "effectiveFrom": "2025-10-30",
    "clauses": [
      {
        "article": "제51조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 할 경우에는 다음 각 호의 모든 기준에 적합하게 건축해야 한다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준을 따른다.\n건축물의 층수: 5층 이하일 것",
        "note": null
      },
      {
        "article": "제55조제4항제2호",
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
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다. 다만 완화하여 적용할 수 있는 범위는 1.2배 이하로 한다.\n건축물 높이제한 완화: [1+(공개공지등 면적÷대지면적)]×법 제60조에 따른 높이제한 기준",
        "note": null
      }
    ]
  }
])
