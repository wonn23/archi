import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 영월군",
    "ordinanceTitle": "영월군 건축 조례",
    "officialId": "2177315",
    "promulgationNo": "3092",
    "effectiveFrom": "2026-10-08",
    "article": "제38조제1항",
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
      "article": "제38조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "연면적 10제곱미터 이하인 부속건축물 및 담장",
        "영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북 방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로에 접합 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다.1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 다음 각 호의 건축물을 건축하는 경우에는 제1항부터 제2항까지의 규정을 적용하지 아니한다.1. 연면적 10제곱미터 이하인 부속건축물 및 담장2. 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2177315",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
