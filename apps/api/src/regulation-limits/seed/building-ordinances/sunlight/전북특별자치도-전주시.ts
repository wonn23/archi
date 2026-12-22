import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 전주시",
    "ordinanceTitle": "전주시 건축 조례",
    "officialId": "2098561",
    "promulgationNo": "4354",
    "effectiveFrom": "2025-12-26",
    "article": "제42조제1항",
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
      "article": "제42조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [],
    "citesRepealedProvision": false,
    "sourceText": "① 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위한 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.3.15.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2024.3.15.>\n④ 정북방향으로 접하고 있는 대지의 소유자와 합의한 2층 이하로서 높이가 8미터 이하인 건축물과 지상 1층으로서 연면적 10제곱미터 이하인 부속건축물에는 제1항부터 제3항까지의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098561",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
