import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 산청군",
    "ordinanceTitle": "산청군 건축 조례",
    "officialId": "2033539",
    "promulgationNo": "2802",
    "effectiveFrom": "2025-05-01",
    "article": "제30조제1항",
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
    "exemption": null,
    "multiFamily": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우, 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. <개정 2012.12.31., 2023.12.28.>1. 삭제 <2014.4.11.>2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2014.4.11., 2023.12.28.>3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1 이상 <개정 2014.4.11., 2023.12.28.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2033539",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
