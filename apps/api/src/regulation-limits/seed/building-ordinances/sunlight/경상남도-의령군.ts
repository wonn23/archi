import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 의령군",
    "ordinanceTitle": "의령군 건축 조례",
    "officialId": "1885041",
    "promulgationNo": "2639",
    "effectiveFrom": "2023-12-20",
    "article": "제34조제1항",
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
      "article": "제34조제2항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "높이 3미터 이하인 담장",
        "1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 10제곱미터 이하로서 북측방향으로 채광창이 없는 경우로 한정한다)",
        "영 제119조제1항제5호에 따른 건축물의 높이에 산입되지 아니하는 부분",
        "정북방향으로 접하고 있는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제86조제2항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다. 다만, 건축물의 미관 향상을 위하여 너비 20미터 이상의 도로에 접한 대지 상호간에 건축하는 건축물의 경우에는 그러하지 아니하다. 다만, 영 제86조제2항에 해당하는 경우에는 그러하지 아니한다. <개정 2023.12.20.>, <단서신설 2023.12.20.>1. <삭제 2014.8.6.>2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터이상 <개정 2014.8.6., 2023.12.20.>3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1이상 <개정 2014.8.6., 2023.12.20.>\n② 법 제61조제4항에 따라 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다.1. 높이 3미터 이하인 담장2. 1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 10제곱미터 이하로서 북측방향으로 채광창이 없는 경우로 한정한다) <개정 2020.12.16.>3. 영 제119조제1항제5호에 따른 건축물의 높이에 산입되지 아니하는 부분4. 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 <개정 2014.8.6.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1885041",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
