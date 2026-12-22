import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 강릉시",
    "ordinanceTitle": "강릉시 건축 조례",
    "officialId": "2071113",
    "promulgationNo": "1897",
    "effectiveFrom": "2025-10-22",
    "article": "제39조제1항",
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
      "article": "제39조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물",
        "대지의 정북방향(正北方向)으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.\n1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2023.12.27.>\n2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2023.12.27.>\n④ 법 제61조제4항에 따른 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하면 법 제61조제1항부터 제3항까지의 규정을 적용하지 않을 수 있다.<개정 2019. 2. 13>\n1. 높이 4미터 이하이고 연면적 10제곱미터 이하인 부속건축물\n2. 대지의 정북방향(正北方向)으로 건축이 금지된 공지가 접한 경우\n3. 정북방향으로 접하는 대지 및 건축물의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2071113",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
