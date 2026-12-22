import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 김제시",
    "ordinanceTitle": "김제시 건축 조례",
    "officialId": "2196261",
    "promulgationNo": "1881",
    "effectiveFrom": "2026-12-16",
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
    "exemption": {
      "article": "제41조제2항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향을 도로ㆍ공원ㆍ하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우(단, 건축물의 높이가 4미터 이하인 경우)",
        "높이가 4미터 이하이면서 연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따른 일조확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 “건축조례로 정하는 건축물의 높이제한”이란 다음 각 호의 어느 하나에 해당하는 경우를 말한다.1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상<일부개정 2024.5.8.>2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 당해 건축물의 각 부분의 높이의 2분의 1 이상<일부개정 2024.5.8.>\n② 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다.1. 정북방향을 도로ㆍ공원ㆍ하천 등 건축이 금지된 공지에 접하는 대지인 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우(단, 건축물의 높이가 4미터 이하인 경우)3. 높이가 4미터 이하이면서 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196261",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
