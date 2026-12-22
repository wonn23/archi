import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 남해군",
    "ordinanceTitle": "남해군 건축 조례",
    "officialId": "2119931",
    "promulgationNo": "2896",
    "effectiveFrom": "2026-04-07",
    "article": "제44조제1항",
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
      "article": "제44조제5항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 20제곱미터 미만으로서 북측방향으로 채광창이 없는 경우에 한한다)",
        "너비 6미터 이상인 도로에 접한 대지 상호간의 건축하는 2층 이하로서 높이가 8미터 이하인 주거용 외 건축물"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2024.4.30.>1. 높이 10미터 이하인 부분: 1.5미터 이상2. 높이 10미터를 초과하는 부분: 해당 건축물 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 다음 각 호 어느 하나에 해당하는 건축물은 법 제61조제1항부터 제3항의 규정을 적용하지 아니한다.1. 1층으로서 높이 4미터 이하의 부속건축물(바닥면적의 합계가 20제곱미터 미만으로서 북측방향으로 채광창이 없는 경우에 한한다)2. 너비 6미터 이상인 도로에 접한 대지 상호간의 건축하는 2층 이하로서 높이가 8미터 이하인 주거용 외 건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2119931",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
