import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 철원군",
    "ordinanceTitle": "철원군 건축조례",
    "officialId": "2093533",
    "promulgationNo": "2836",
    "effectiveFrom": "2025-11-12",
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
      "article": "제36조제7항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우",
        "높이 2미터 이하의 담장",
        "연면적 10제곱미터 이하인 부속건축물"
      ]
    },
    "multiFamily": [
      "⑥ 「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조제1항에 따라 시장정비 사업으로 공동주택을 갖춘 복합형상가 건축물을 건축하는 경우 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리는 다음 각 호와 같다.1. 일반주거지역 : 3배이하2. 준주거지역 : 4배이하"
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 각 호 외의 부분에서 “건축조례로 정하는 거리”란 다음 각 호의 구분에 따른다. <개정 2023. 2. 22., 2023. 12. 13.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1\n⑦ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당하는 경우에는  법 제61조제1항부터 제3항까지를 적용하지 아니한다.1. 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우2. 높이 2미터 이하의 담장3. 연면적 10제곱미터 이하인 부속건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2093533",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
