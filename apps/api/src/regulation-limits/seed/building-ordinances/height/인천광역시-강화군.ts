import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "인천광역시 강화군",
    "ordinanceTitle": "강화군 건축 조례",
    "officialId": "2169411",
    "promulgationNo": "2987",
    "effectiveFrom": "2026-09-21",
    "clauses": [
      {
        "article": "제32조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽 건축 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 따른다.\n건축물의 층수: 5층 이하로서 같은 층수의 건축물에 한정함",
        "note": "맞벽 건축물끼리 층수가 같아야 함"
      },
      {
        "article": "제36조제4항제2호",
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
        "sourceText": "법 제43조제2항 및 영 제27조의2제4항에 따라 공개 공지 등을 확보한 건축물에 법 제56조(「인천광역시 도시계획 조례」 제65조제6항에 따른 용적률을 제외한다) 및 법 제60조를 완화하여 적용하려는 경우에는 다음 각 호의 기준에 따른다. 이 경우 완화하여 적용할 수 있는 범위는 1.2배를 초과할 수 없다. [후단신설 2023. 9. 20.]\n건축물 높이의 제한 완화: [1+(공개 공지 등 면적÷대지면적)]×법 제60조에 따른 높이제한 기준",
        "note": null
      }
    ]
  }
])
