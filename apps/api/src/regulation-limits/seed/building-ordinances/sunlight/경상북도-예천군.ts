import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 예천군",
    "ordinanceTitle": "예천군 건축 조례",
    "officialId": "2096263",
    "promulgationNo": "2725",
    "effectiveFrom": "2025-12-24",
    "article": "제25조제1항",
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
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따른 전용주거지역 및 일반주거지역에서 건축하는 건축물은 일조 등의 확보를 위하여 건축물의 각 부분을 정북 방향의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. 다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로(너비 20미터 이상 도로에 접한 시설녹지 및 20미터 이상 도로와 평행으로 연속되게 접한 도로를 포함한다)에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. <개정 2024. 12. 30.>1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터 초과 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의1 이상",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2096263",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
