import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 당진시",
    "ordinanceTitle": "당진시 건축 조례",
    "officialId": "2193641",
    "promulgationNo": "1537",
    "effectiveFrom": "2026-12-10",
    "article": "제39조제1항",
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
        "heightToM": "17",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "5"
        }
      },
      {
        "heightFromM": "17",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": null,
    "clauses": [],
    "citedProvisions": [],
    "citesRepealedProvision": false,
    "sourceText": "① 「건축법」 제61조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2021.10.29.> <개정 2026.12.10.>\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터이상 <개정 2013.12.31> <개정 2024.2.15.>\n2. 높이 10미터 초과 17미터 이하인 부분: 인접대지경계선으로부터 5미터 이상 <개정 2013.12.31> <개정 2024.2.15.> <개정 2026.12.10.>\n3. 높이 17미터 초과인 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026.12.10.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193641",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
