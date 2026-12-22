import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 정읍시",
    "ordinanceTitle": "정읍시 건축 조례",
    "officialId": "2148201",
    "promulgationNo": "2352",
    "effectiveFrom": "2026-07-10",
    "article": "제33조제1항",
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
    "sourceText": "① 영 제86조제1항에 따라 일조 등의 확보를 위한 건축물의 각 부분을 정북방향으로의 인접 대지 경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 10미터 이하인 부분 : 인접 대지 경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접 대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2148201",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
