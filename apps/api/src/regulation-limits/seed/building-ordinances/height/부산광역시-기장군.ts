import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "부산광역시 기장군",
    "ordinanceTitle": "부산광역시 기장군 건축 조례",
    "officialId": "2120273",
    "promulgationNo": "1626",
    "effectiveFrom": "2026-04-08",
    "clauses": [
      {
        "article": "제40조제2항제2호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽건축 기준은 다음 각 호와 같다.다만,「국토의 계획 및 이용에 관한 법률」에 따른 지구단위계획으로 정하는 경우에는 그에 따른다.\n건축물의 층수 : 5층 이하일 것.",
        "note": null
      },
      {
        "article": "제42조제4항제2호",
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
        "sourceText": "제3항제1호부터 제6호까지의 요건을 충족하는 경우 영 제27조의2제4항에 따른 건축기준을 완화하여 적용하는 범위는 다음 각 호의 어느 하나와 같다. 이 경우 각 호의 건축기준 완화적용에 있어 공개공지등의 면적은 법 제42조에 따른 조경면적을 제외한 면적으로 산정하며, 완화하여 적용할 수 있는 범위는 100분의 120을 초과할 수 없다.\n완화할 수 있는 높이 = [1+(공개공지등 면적÷대지면적)]×법 제60조에 따라 제한된 높이",
        "note": null
      }
    ]
  }
])
