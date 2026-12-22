import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "대구광역시",
    "ordinanceTitle": "대구광역시 건축 조례",
    "officialId": "2181437",
    "promulgationNo": "6551",
    "effectiveFrom": "2026-11-12",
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
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역 또는 일반주거지역에서 일조권 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2024.02.20., 2026.10.30.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.02.20., 2026.10.30.>\n2. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상 <신설 2026.10.30.>\n3. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상 <개정 2024.02.20.> <제2호에서 이동 및 개정 2026.10.30.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2181437",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
