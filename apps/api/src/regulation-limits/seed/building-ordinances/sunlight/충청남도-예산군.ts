import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 예산군",
    "ordinanceTitle": "예산군 건축 조례",
    "officialId": "2121635",
    "promulgationNo": "3156",
    "effectiveFrom": "2026-04-09",
    "article": "제43조제2항",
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
      "article": "제43조제1항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공터에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "② 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 일조권 확보를 위하여 건축물의 높이제한은 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장 및 연면적 10제곱미터 이하인 부속건축물 또는 영 제119조제1항제5호에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니한다.1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당건축물 각 부분 높이의 2분의 1 이상\n① 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에는 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다.1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공터에 접하는 대지인 경우 <개정 2024.12.23.>2. 정북방향으로 접하는 대지의 소유자와 합의한 경우3. 담장과 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2121635",
    "verification": "SOURCE_CHECKED",
    "note": "구간이 제2항에 있다"
  }
})
