import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 포항시",
    "ordinanceTitle": "포항시 건축 조례",
    "officialId": "2110467",
    "promulgationNo": "2343",
    "effectiveFrom": "2026-02-19",
    "article": "제27조제1항",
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
      "article": "제27조제6항",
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
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2009.04.07, 2013. 7. 23., 2015.6.9, 2019.3.26., 2024.1.3.>1. 삭제<2013. 7. 23>2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2013. 7. 23., 2024.1.3.>3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상 <개정 2013. 7. 23., 2015.6.9., 2024.1.3.>\n⑥ 법 제61조제4항에 따라 2층 이내로서 높이가 8미터 이내인 건축물로 정북방향으로 접하는 대지소유자의 건축 동의가 있는 경우에는 제1항을 적용하지 아니할 수 있다.<개정 2009.04.07, 2012.11.13., 2015.6.9>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2110467",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
