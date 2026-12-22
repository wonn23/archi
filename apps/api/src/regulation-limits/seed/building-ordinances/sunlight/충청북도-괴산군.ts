import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 괴산군",
    "ordinanceTitle": "괴산군 건축 조례",
    "officialId": "2097805",
    "promulgationNo": "3044",
    "effectiveFrom": "2025-12-26",
    "article": "제32조제1항",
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
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. 다만, 건축물의 미관향상을 위하여 너비 20미터 이상의 도로(자동차전용도로를 포함한다)에 접한 대지(도로와 대지의 사이에 도시계획시설인 완충녹지가 있는 경우에 그 대지를 포함한다)상호간에 건축하는 건축물의 경우에는 그러하지 아니한다.\n1. 삭제 <2013.5.16>\n2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <2013.5.16><개정 2023.12.29. 조례 제2850호>\n3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1이상 <2013.5.16><개정 2023.12.29. 조례 제2850호>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2097805",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
