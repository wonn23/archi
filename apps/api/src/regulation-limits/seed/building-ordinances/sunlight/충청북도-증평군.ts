import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 증평군",
    "ordinanceTitle": "증평군 건축 조례",
    "officialId": "2152453",
    "promulgationNo": "1267",
    "effectiveFrom": "2026-05-08",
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
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제35조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우〔제목개정 2022. 4. 29〕"
      ]
    },
    "multiFamily": [
      "② 영 제86조제3항 각 호 외의 부분 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각 방향으로 인접 대지경계선까지의 수평거리가 1미터 이상인 다세대주택은 영 제86조제2항제1호를 적용하지 않는다."
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 조례로 정하는 거리는 다음 각 호와 같다.〈개정 2022. 4. 29, 2024. 4. 5〉1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1이상\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호에 해당하는 경우에는 법 제1항부터 제3항까지의 규정을 적용하지 아니할 수 있다.〈개정 2022. 4. 29〉1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우〔제목개정 2022. 4. 29〕",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2152453",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
