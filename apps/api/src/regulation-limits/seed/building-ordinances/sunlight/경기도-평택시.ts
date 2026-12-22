import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 평택시",
    "ordinanceTitle": "평택시 건축 조례",
    "officialId": "2186997",
    "promulgationNo": "2689",
    "effectiveFrom": "2026-11-16",
    "article": "제37조제1항",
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
        "heightToM": "17",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "5"
        }
      },
      {
        "heightFromM": "17",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제37조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에  따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장과 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물의 경우에는 그러하지 아니하다. <개정 2022. 8. 12., 2023. 12. 29., 2026. 11. 16.>\n1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상\n2. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상\n3. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이 8미터 이하인 건축물에 대해서는 다음 각 호의 어느 하나에 해당하는 경우에 일조권 규정을 적용하지 아니한다.\n1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우\n2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2186997",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
