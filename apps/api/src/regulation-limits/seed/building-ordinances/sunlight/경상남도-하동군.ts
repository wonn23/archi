import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 하동군",
    "ordinanceTitle": "하동군 건축 조례",
    "officialId": "2183929",
    "promulgationNo": "2775",
    "effectiveFrom": "2026-11-10",
    "article": "제28조제1항",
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
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역과 일반주거지역안에서 건축하는 건축물은 일조 등의 확보를 위하여 정북방향(正北方向)의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. 다만, 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우로써 건축물의 미관향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. <개정 2015.11.23., 2026. 11. 10.>1. <삭제 2015.11.23.>2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2015.11.23., 개정  2024.2.5.>3. 높이 10미터 초과 17미터 이하인 부분 : 인접대지경계선으로부터 5미터 이상 <개정 2015.11.23., 2024.2.5., 2026. 11. 10.>4. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026. 11. 10.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2183929",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
