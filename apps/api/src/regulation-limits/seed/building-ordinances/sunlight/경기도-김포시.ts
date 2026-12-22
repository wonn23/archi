import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 김포시",
    "ordinanceTitle": "김포시 건축조례",
    "officialId": "2189267",
    "promulgationNo": "2336",
    "effectiveFrom": "2026-11-24",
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
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상을 띄어 건축하여야 한다. <개정 2020. 9. 29.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2013. 6. 14., 2023.12.29.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상 (개정 2013.6.14, 2023.12.29.)3. 삭제 <2013. 6. 14.>\n④ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우에는 2층 이하로서 높이가 8미터이하인 건축물에 대하여는 제1항을 적용하지 않는다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189267",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
