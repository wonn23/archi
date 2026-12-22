import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 의정부시",
    "ordinanceTitle": "의정부시 건축 조례",
    "officialId": "2163451",
    "promulgationNo": "3727",
    "effectiveFrom": "2026-08-19",
    "article": "제43조제1항",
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
      "article": "제43조제4항",
      "maxFloors": "1",
      "maxHeightM": "4",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북(正北)방향의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다.<개정 2015. 10. 12., 2024. 2. 23.>1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 1층 이하로서 높이가 4미터 이하인 건축물의 경우에 정북방향(정남방향으로 띄어야 하는 경우를 포함한다)으로 접하고 있는 건축물 및 대지의 소유자와 합의한 경우에는 제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정 2017.11.15.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2163451",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
