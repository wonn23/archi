import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 고령군",
    "ordinanceTitle": "고령군 건축 조례",
    "officialId": "1901319",
    "promulgationNo": "2483",
    "effectiveFrom": "2023-12-31",
    "article": "제26조제1항",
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
      "article": "제26조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. <개정 2006.3.24, 2010.12. 17, 2013.7.31>1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상<개정 2023.12.31.>2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상<개정 2023.12.31.>\n③ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 2층이하로서 높이가 8미터 이하인 건축물에 대하여는 제1항 내지 제3항의 규정을 적용하지 아니한다. <개정 2006.3.24><개정 2010. 12. 17>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1901319",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
