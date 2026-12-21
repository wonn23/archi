import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 영주시",
    "ordinanceTitle": "영주시 건축 조례",
    "officialId": "2159003",
    "promulgationNo": "1732",
    "effectiveFrom": "2026-08-10",
    "article": "제40조제1항",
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
      "article": "제40조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "② 영 제86조제3항 각 호 외의 부분 단서에 따른 다세대주택의 경우 영 제86조제3항제1호에도 불구하고 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리는 1미터 이상으로 한다."
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상 띄워 건축하여야 한다.1. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 부속용도의 건축물로 인근 대지 및 건축물 소유자의 동의를 받은 경우(단, 신축시 별동에 한함) 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159003",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
