import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 인제군",
    "ordinanceTitle": "인제군 건축 조례",
    "officialId": "1966277",
    "promulgationNo": "2743",
    "effectiveFrom": "2024-09-12",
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
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한정한다)",
        "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 정북(正北)방향으로 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다. <개정 2023.12.21.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상\n⑥ 법 제61조제4항에 따른 건축물은 다음 각 호와 같다.1. 단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한정한다)2. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1966277",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
