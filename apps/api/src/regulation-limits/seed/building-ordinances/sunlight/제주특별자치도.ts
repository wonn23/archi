import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "제주특별자치도",
    "ordinanceTitle": "제주특별자치도 건축 조례",
    "officialId": "2158703",
    "promulgationNo": "4355",
    "effectiveFrom": "2026-08-07",
    "article": "제30조제1항",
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
    "exemption": null,
    "clauses": [],
    "citedProvisions": [
      "법 제408조제2항",
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 제주특별법 제408조제2항 및 법 제61조제1항에 따라 건축물의 각 부분을 정북(正北) 방향으로의 인접 대지경계선으로부터 다음 각 호의 구분에 따른 거리 이상을 띄어 건축하여야 한다. <개정 2024. 01. 04.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2158703",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
