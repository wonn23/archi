import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 봉화군",
    "ordinanceTitle": "봉화군 건축 조례",
    "officialId": "2166803",
    "promulgationNo": "3584",
    "effectiveFrom": "2026-09-03",
    "article": "제37조제1항",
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
      "article": "제37조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 및 일반주거지역안에 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2023.12.28.>\n2. 높이 10미터 초과인 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2023.12.28.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로써 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다.\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2166803",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
