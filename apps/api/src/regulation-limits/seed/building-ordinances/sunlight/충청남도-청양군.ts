import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 청양군",
    "ordinanceTitle": "청양군 건축 조례",
    "officialId": "2194795",
    "promulgationNo": "3019",
    "effectiveFrom": "2026-12-15",
    "article": "제38조제1항",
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
      "article": "제38조제5항",
      "maxFloors": null,
      "maxHeightM": "3",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다.<개정 2017.12.15., 2023. 12. 27., 2025. 4. 1.>1. 높이 10미터 이하인 부분 : 인접 대지 경계선으로부터 1.5미터 이상 <개정 2014. 4. 4.>2. 높이 10미터를 넘는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1 <개정 2014. 4. 4.>\n⑤ 법 제61조제4항에 따라 높이 3미터 이하로서 연면적 10제곱미터 이하인 부속건축물은 제1항을 적용하지 않는다.<개정 2017.12.15.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194795",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
