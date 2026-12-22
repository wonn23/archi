import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 영동군",
    "ordinanceTitle": "영동군 건축 조례",
    "officialId": "2126733",
    "promulgationNo": "3186",
    "effectiveFrom": "2026-04-30",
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
      "article": "제34조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.12.31.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2024.12.31.>\n④ 법 제61조제4항에 따라 2층 이하이고 높이가 8미터 이하인 건축물로 정북방향으로 접하는 대지소유자의 건축 동의가 있는 경우에는 제1항을 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126733",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
