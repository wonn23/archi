import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 보은군",
    "ordinanceTitle": "보은군 건축 조례",
    "officialId": "2046641",
    "promulgationNo": "3004",
    "effectiveFrom": "2025-06-27",
    "article": "제36조제1항",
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
      "article": "제36조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우에는 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄워야 하는 거리는 다음 각 호와 같다. 다만, 담장·연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분으로서 인접대지 소유자와 합의한 경우에는 그러하지 아니하다.· <개정 2023. 6. 30., 2024. 6. 21.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 다음 각 호의 어느 하나에 해당하는 경우에는 제1항 및 제3항부터 제5항까지의 규정을 적용하지 아니할 수 있다.· <개정 2023. 6. 30., 2025. 6. 27.>1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2046641",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
