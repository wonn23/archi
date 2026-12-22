import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 횡성군",
    "ordinanceTitle": "횡성군 건축 조례",
    "officialId": "2010591",
    "promulgationNo": "2807",
    "effectiveFrom": "2024-12-18",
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
    "exemption": {
      "article": "제32조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "연면적 10제곱미터 이하인 부속건축물 및 담장",
        "정북방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우(공동주택은 제외한다)"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접 대지 경계선으로부터 다음의 거리를 띄어 건축해야 한다. <본항개정 2017.4.20.>1. 높이 10미터 이하인 부분: 인접대지 경계선으로부터 1.5미터 이상 <개정 2024. 4. 9.>2. 높이 10미터를 초과하는 부분: 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2024. 4. 9.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 다음 각 호의 건축물을 건축하는 경우에는 같은 조 제1항부터 제3항까지 적용하지 않는다.1. 연면적 10제곱미터 이하인 부속건축물 및 담장2. 정북방향으로 접하는 대지의 소유자와 합의하여 공증서를 작성한 경우(공동주택은 제외한다)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2010591",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
