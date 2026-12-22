import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 양주시",
    "ordinanceTitle": "양주시 건축 조례",
    "officialId": "2126151",
    "promulgationNo": "1520",
    "effectiveFrom": "2026-04-27",
    "article": "제37조제1항",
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
    "exemption": {
      "article": "제37조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는, 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2013. 7. 29., 2024. 3. 4.>\n1. 삭제 <2013. 7. 29.>\n2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상\n3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대해 법 제61조제1항부터 제3항까지의 일조권 관련 규정을 적용하지 않을 수 있는 경우는 대지의 소유자가 정북방향으로 접하고 있는 대지의 소유자들과 합의한 경우로 한다. <개정 2009. 2. 9.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126151",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
