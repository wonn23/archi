import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 임실군",
    "ordinanceTitle": "임실군 건축 조례",
    "officialId": "2006069",
    "promulgationNo": "2814",
    "effectiveFrom": "2024-12-31",
    "article": "제30조제1항",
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
      "article": "제30조제2항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "공동주택의 부속건축 또는 부대복리시설인 건축물로서 그 높이가 다른 건축물의 외벽까지의 수평거리 이하인 경우",
        "정북방향으로 도로, 공원, 광장, 하천, 철도 등 건축이 금지된 공지에 접하는 대지인 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 건축물의 미관향상을 위하여 너비 20미터이상의 도로(자동차전용도로를 포함한다)에 접한 대지 상호간(대지 사이에 도로가 있는 양쪽 대지를 포함한다)에는 그러하지 아니하다.<개정 2011.03.31>1. 높이 10미터 이하인 부분은 인접대지경계선으로부터 1.5미터 이상 <개정 2013. 7. 10., 2024. 11. 13.>2. 높이 10미터를 초과하는 부분은 인접대지경계선으로부터 당해 건축물의 각 부분의 높이의 2분의1 이상 <개정 2013. 7. 10., 2024. 11. 13.>\n② 법 제61조제4항의 규정에서 “해당 지방자치단체의 조례가 정하는 바”라 함은 다음 각 호의 어느 하나에 해당하는 경우를 말한다.<개정 2011.03.31> <2022.4.15.>1. 정북방향으로 접하는 대지의 소유자와 합의한 경우2. 공동주택의 부속건축 또는 부대복리시설인 건축물로서 그 높이가 다른 건축물의 외벽까지의 수평거리 이하인 경우3. 정북방향으로 도로, 공원, 광장,  하천, 철도 등 건축이 금지된 공지에 접하는 대지인 경우<신설 2014.12.31>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2006069",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
