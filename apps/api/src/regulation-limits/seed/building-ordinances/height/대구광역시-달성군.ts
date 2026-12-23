import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "대구광역시 달성군",
    "ordinanceTitle": "대구광역시 달성군 건축 조례",
    "officialId": "2183817",
    "promulgationNo": "3277",
    "effectiveFrom": "2026-11-10",
    "clauses": [
      {
        "article": "제35조제4항제2호",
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
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호와 같다. 다만, 다른 법령 및 조례에 따라 공개공지 등에 대하여 완화를 받은 경우에는 제외하며, 최대 완화기준은 해당 기준의 1.2배까지로 한다.\n높이제한의 완화 :〔1+(공개공지면적/대지면적)〕×법 제60조에 따른 높이제한 기준",
        "note": null
      },
      {
        "article": "제41조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 전부에 해당하는 기준에 적합하게 건축을 하여야 한다.\n맞벽건축물의 층수 : 5층 이하일 것",
        "note": null
      }
    ]
  }
])
