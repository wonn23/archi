import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 거제시",
    "ordinanceTitle": "거제시 건축 조례",
    "officialId": "2184981",
    "promulgationNo": "2432",
    "effectiveFrom": "2026-11-12",
    "article": "제24조제1항",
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
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역과 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어 건축하여야 하는 거리는 다음 각 호의 어느 하나와 같다. <개정 2009.12.9, 2013.12.6,2015.10.1., 2021.9.24.>1. <삭제 2013.12.6>2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상<개정 2013.12.6.,2024.5.23.>3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정 2013.12.6.,2024.5.23.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184981",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
