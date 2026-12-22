import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 완주군",
    "ordinanceTitle": "완주군 건축 조례",
    "officialId": "2085641",
    "promulgationNo": "3460",
    "effectiveFrom": "2025-11-13",
    "article": "제32조제1항",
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
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 일조확보를 위하여 조례로 정하는 건축물 높이제한은 다음 각 호와 같다.<개정 2013.6.27, 2016.9.29, 2017.5.11, 2024.3.21>\n1. 높이 10미터 이하인 부분 : 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n3. 삭제 <2013.6.27>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2085641",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다 / 삭제된 호는 건너뛰었다"
  }
})
