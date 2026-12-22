import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 영광군",
    "ordinanceTitle": "영광군 건축 조례",
    "officialId": "2160161",
    "promulgationNo": "3116",
    "effectiveFrom": "2026-08-10",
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
        "정북방향으로 접하고 있는 대지의 소유자와 합의한 경우",
        "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문인 경우",
        "연면적 10제곱미터 이하인 단층 부속건축물인 경우",
        "영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2024. 7. 10.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 다음 각 호의 건축물을 건축하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는다.1. 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우2. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문인 경우3. 연면적 10제곱미터 이하인 단층 부속건축물인 경우4. 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2160161",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
