import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 영암군",
    "ordinanceTitle": "영암군 건축 조례",
    "officialId": "2193759",
    "promulgationNo": "3067",
    "effectiveFrom": "2027-01-01",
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
    "exemption": {
      "article": "제35조제5항",
      "maxFloors": "1",
      "maxHeightM": null,
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 정북방향 인접대지 경계선으로부터 띄어야 할 건축물의 각 부분의 거리는 다음 각 호와 같다. <개정 2013. 5. 9., 2016. 12. 15., 2024. 2. 8.>\n1. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 건물 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 영 제2조제12호에 따른 부속건축물(1층 이하로서 면적이 10제곱미터 이하의 경우를 말한다)에 대하여 제1항 및 제2항을 적용하지 아니한다. <개정 2011. 12. 29.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193759",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
