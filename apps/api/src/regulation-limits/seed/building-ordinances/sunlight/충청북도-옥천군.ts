import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 옥천군",
    "ordinanceTitle": "옥천군 건축 조례",
    "officialId": "2088227",
    "promulgationNo": "3396",
    "effectiveFrom": "2025-11-20",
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
        "정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 각 호 외의 부분에서 “건축조례로 정하는 거리”란 다음 각 호를 말한다.<개정 2024.3.8.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터<개정 2024.3.8.>\n2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1<개정 2024.3.8.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하면 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다.\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2088227",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
