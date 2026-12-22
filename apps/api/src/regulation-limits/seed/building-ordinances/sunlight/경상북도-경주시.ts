import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 경주시",
    "ordinanceTitle": "경주시 건축 조례",
    "officialId": "2075527",
    "promulgationNo": "1918",
    "effectiveFrom": "2025-10-01",
    "article": "제31조제1항",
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
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 법 제61조제1항 및 영 제86조제1항에 따라 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄워 건축하여야 한다. <개정 2014. 4. 30., 2015. 11. 30., 2021.12.24., 2024.7.12.>1. 높이 10미터 이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 그 건축물의 각 부분의 높이의 2분의1 이상3. 삭제 <2014.4.30>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2075527",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
