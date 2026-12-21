import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 남원시",
    "ordinanceTitle": "남원시 건축 조례",
    "officialId": "2198267",
    "promulgationNo": "2333",
    "effectiveFrom": "2026-12-18",
    "article": "제35조제1항",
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
      "article": "제35조제6항",
      "maxFloors": "2",
      "maxHeightM": null,
      "conditions": [
        "정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "multiFamily": [
      "⑦ 「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 일반주거지역이나 준주거지역 및 준공업지역에 위치한 시장에 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 다음 각 호 이하로 한다. 1. 일반주거지역 : 3배 이하2. 준주거지역 및 준공업지역 : 4배 이하"
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 일조 등의 확보를 위한 건축물의 높이 제한은 다음 각 호에서 정하는 바를 말한다. 다만, 담장 및 연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 예외로 한다. <개정 2010.4.27, 2013.5.10., 2014.4.2., 2015.3.31., 2026.12.18.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.2.5.>2. 높이 10미터 초과 17미터 이하인 부분 : 인접 대지경계선으로부터 5미터 이상 <신설 2026.12.18.>3. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2024.2.5., 2026.12.18.>\n⑥ 법 제61조제4항에 따라 2층 이하로서 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니할 수 있다. <개정 2010.4.27, 2013.5.10., 2026.12.18.>1. 정북방향으로 도로, 공원, 하천 등 건축이 금지된 공지에 접하는 대지인 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2198267",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
