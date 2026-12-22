import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 문경시",
    "ordinanceTitle": "문경시 건축 조례",
    "officialId": "2024865",
    "promulgationNo": "1748",
    "effectiveFrom": "2025-03-26",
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
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 및 일반주거지역에서 건축하는 건축물은 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. <개정 2021.12.22.>1. 삭제 <2013.7.15.>2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2013.7.15.>, <개정 2024.3.14.>3. 높이 10미터 초과 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의1 이상 <개정 2013.7.15.>, <개정 2024.3.14.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2024865",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
