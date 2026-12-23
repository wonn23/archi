import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "인천광역시 옹진군",
    "ordinanceTitle": "옹진군 건축 조례",
    "officialId": "1984767",
    "promulgationNo": "2639",
    "effectiveFrom": "2024-11-13",
    "clauses": [
      {
        "article": "제3조제6항제2호",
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
        "sourceText": "「녹색건축물 조성 지원법」제15조제2항의 기준에 적합한 건축물의 완화 범위는 다음 각 호와 같다.\n「건축법」제56조 및 제60조에 따른 건축물의 용적률 및 높이 제한은 100분의 115이하인 경우",
        "note": null
      },
      {
        "article": "제29조제2항제3호",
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
        "sourceText": "영 제81조제4항에 따른 맞벽건축 기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 당해 계획구역에서 정한 건축기준에 의한다.\n건축물의 층수 : 5층 이하로서 동일한 층수의 건축물에 한함",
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
        "sourceText": "법 제43조제2항 및 영 제27조의2제4항에 따라 공개 공지 또는 공개공간을 확보한 건축물에 법 제56조(「인천광역시 도시계획 조례」제65조제6항에 따른용적률을 제외한다) 및 법 제60조의 규정을 완화하여 적용하고자 하는경우에는 다음 각 호의 기준에 의한다. 다만, 해당지역에 적용하는 용적률 및 건축물 높이기준의 1.2배를 초과할 수 없다.\n건축물의 높이제한 : [1+(공개공지등 면적÷대지면적)]×법 제60조에 따른 높이제한 기준",
        "note": null
      }
    ]
  }
])
