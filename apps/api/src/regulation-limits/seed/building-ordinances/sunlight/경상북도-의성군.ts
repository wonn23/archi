import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 의성군",
    "ordinanceTitle": "의성군 건축 조례",
    "officialId": "2103555",
    "promulgationNo": "2995",
    "effectiveFrom": "2026-01-01",
    "article": "제31조제1항",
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
      "article": "제31조제3항",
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
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2014.8.13., 2017.04.03.>1. <삭제2014.8.13.>2. 높이 10미터이하인 부분 : 인접대지경계선으로부터 1.5미터이상 <개정 2025.6.5.>3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물의 각 부분의 높이의 2분의 1이상 <개정 2025.6.5.>\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로써 대지의 정북방향으로 건축이 금지된 공지가 접한 경우에는 제1항 및 제2항의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2103555",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
