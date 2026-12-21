import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 화성시",
    "ordinanceTitle": "화성시 건축 조례",
    "officialId": "2186289",
    "promulgationNo": "2661",
    "effectiveFrom": "2026-11-13",
    "article": "제38조제1항",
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
      "article": "제38조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "⑥ 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건축물의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 다음 각 호 이하로 적용한다. 1. 일반주거지역 : 3배 이하2. 준주거지역, 준공업지역 : 4배 이하"
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 각 호 외의 부분에서 “건축조례로 정하는 거리”란 다음 각 호를 말한다. (개정 2023. 12. 29, 2024. 3. 20)1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 2층 이하로써 높이가 8미터 이하인 건축물에 대하여는 제1항을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2186289",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
