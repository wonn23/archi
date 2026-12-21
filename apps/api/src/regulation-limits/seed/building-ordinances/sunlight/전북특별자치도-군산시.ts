import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 군산시",
    "ordinanceTitle": "군산시 건축 조례",
    "officialId": "1960951",
    "promulgationNo": "2220",
    "effectiveFrom": "2024-08-01",
    "article": "제45조제1항",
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
      "article": "제45조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "multiFamily": [
      "② 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리를 2미터 이상 띄어 건축하는 다세대주택인 경우에는 영 제86조제3항제1호를 적용하지 아니한다.",
      "⑥ 「전통시장 및 상점가 육성을 위한 특별법」제53조 및 같은법 시행령 제31조에 의하여 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평 거리의 4배 이하로 한다."
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리이상 띄어 건축하여야 한다.1. 높이 10미터 이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상 <개정 2024.02.20.>2. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1이상 <개정 2024.02.20.>\n⑤ 법 제61조제4항에 의하여 2층 이하로서 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니할 수 있다.1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우3. 담장과 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1960951",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
