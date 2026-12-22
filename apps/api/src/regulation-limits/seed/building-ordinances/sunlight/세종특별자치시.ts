import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "세종특별자치시",
    "ordinanceTitle": "세종특별자치시 건축 조례",
    "officialId": "2163009",
    "promulgationNo": "3029",
    "effectiveFrom": "2026-08-18",
    "article": "제40조제1항",
    "tiers": [
      {
        "heightFromM": null,
        "heightToM": "10",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "1.5"
        }
      },
      {
        "heightFromM": "10",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제40조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호의 구분에 따라 정하는 거리 이상을 띄어 건축하여야 한다. 다만, 예정지역 등 내에 획지형 단독주택용지 또는 블록형 단독주택용지에서의 건축물의 각 부분은 정남방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어야 한다.(개정, 2018. 12. 10.)<개정, 2020. 12. 18.>\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상<개정, 2023. 12. 18.>\n2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정, 2023. 12. 18.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항부터 제3항까지의 규정을 적용하지 아니하고 정남방향으로 한다.\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2163009",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
