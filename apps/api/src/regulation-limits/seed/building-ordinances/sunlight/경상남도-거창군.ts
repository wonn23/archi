import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 거창군",
    "ordinanceTitle": "거창군 건축 조례",
    "officialId": "2069885",
    "promulgationNo": "2980",
    "effectiveFrom": "2025-09-24",
    "article": "제41조제1항",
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
    "sourceText": "① 영 제86조제1항 각 호 외의 부분에서 “건축조례로 정하는 거리”란 다음 각 호를 말한다.(2023.12.27.)1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터(2023.12.27.)2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1(2023.12.27.)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2069885",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다"
  }
})
