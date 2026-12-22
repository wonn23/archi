import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 오산시",
    "ordinanceTitle": "오산시 건축 조례",
    "officialId": "2189109",
    "promulgationNo": "2398",
    "effectiveFrom": "2026-11-19",
    "article": "제35조제1항",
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
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다.〈개정 2013. 6. 17, 2023. 12. 22〉1. 삭제〈2013. 6. 17〉2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상3. 높이 10미터를 초과하는 건축물은 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189109",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 호의 높이 구간이 '부분'이 아니라 '건축물은'으로 쓰여 있다"
  }
})
