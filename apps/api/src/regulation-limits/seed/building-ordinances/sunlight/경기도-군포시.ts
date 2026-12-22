import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 군포시",
    "ordinanceTitle": "군포시 건축 조례",
    "officialId": "2021999",
    "promulgationNo": "2266",
    "effectiveFrom": "2025-03-17",
    "article": "제38조제1항",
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
      "article": "제38조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축하는 경우 건축물의 각 부분은 정북 방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어서 건축하여야 한다. <개정 2024.1.8.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 정북방향으로 접하고 있는 인접대지 소유자와 합의한 동의서를 시장에게 제출하는 경우에는 법 제61조제1항부터 제3항까지를 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2021999",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
