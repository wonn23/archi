import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 속초시",
    "ordinanceTitle": "속초시 건축 조례",
    "officialId": "2079369",
    "promulgationNo": "3199",
    "effectiveFrom": "2025-10-15",
    "article": "제43조제1항",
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
      "article": "제43조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 건축이 금지된 공지에 접하는 경우",
        "정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우",
        "높이 2미터 이하의 담장"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장·연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2024. 4. 5.>\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상 <개정 2024. 4. 5.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당할 때에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정 2020.6.1.>\n1. 정북방향으로 건축이 금지된 공지에 접하는 경우 <신설 2020.6.1.>\n2. 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우 <신설 2020.6.1.>\n3. 높이 2미터 이하의 담장 <신설 2020.6.1.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2079369",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
