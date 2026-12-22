import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 함안군",
    "ordinanceTitle": "함안군 건축 조례",
    "officialId": "2034609",
    "promulgationNo": "2946",
    "effectiveFrom": "2025-05-07",
    "article": "제33조제1항",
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
      "article": "제33조제5항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "높이 4미터 이하인 담장",
        "1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 20제곱미터 미만으로서 북측방향으로 채광창이 없는 경우에 한한다)",
        "영 제119조제1항제5호에 따른 건축물 높이에 산입되지 아니하는 부분",
        "정북방향으로 접하고 있는 대지 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라서 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호 어느 하나에서 정하는 거리이상 띄어 건축하여야 한다.1. <삭제 2014.2.24>2. 높이 10미터 이하인 부분: 인접대지 경계선으로부터 1.5미터 이상 <개정 2014.2.24., 2023. 12. 26.>3. 높이 10미터를 초과하는 부분: 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014.2.24., 2023. 12. 26.>\n⑤ 법 제61조제4항에 따라 다음 각 호 어느 하나에 대하여는 제1항의 규정을 적용하지 아니한다. <개정 2010.4.2., 2023. 12. 26.>1. 높이 4미터 이하인 담장2. 1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 20제곱미터 미만으로서 북측방향으로 채광창이 없는 경우에 한한다) <개정 2010.4.2>3. 영 제119조제1항제5호에 따른 건축물 높이에 산입되지 아니하는 부분 <개정 2023. 12. 26.>4. 정북방향으로 접하고 있는 대지 소유자와 합의한 경우 <신설 2010.4.2>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2034609",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
