import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 완도군",
    "ordinanceTitle": "완도군 건축 조례",
    "officialId": "2190801",
    "promulgationNo": "3267",
    "effectiveFrom": "2026-11-27",
    "article": "제34조제1항",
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
      "article": "제34조제5항",
      "maxFloors": "1",
      "maxHeightM": null,
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항의 규정에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다.(개정 2015. 3. 17)1. 높이 10미터 이하인 부분 : 인접대지 경계선으로 부터 1.5미터 이상 <개정 2025. 5. 1.>2. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로 부터 해당 건축물의 각 부분의 높이의 2분의 1이상 (개정 2015. 3. 17) <개정 2025. 5. 1.>\n⑤ 법 제61조제4항에 따라 영 제2조제12호에 따른 부속건축물(1층 이하로서 면적이 10제곱미터 이하의 경우를 말한다.)에 대하여 제1항 및 제2항을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2190801",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
