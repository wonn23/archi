import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 시흥시",
    "ordinanceTitle": "시흥시 건축 조례",
    "officialId": "2196147",
    "promulgationNo": "2661",
    "effectiveFrom": "2026-12-17",
    "article": "제31조제1항",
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
      "article": "제31조제7항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조 및 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상 띄어 건축해야 한다.〈개정 2008. 6. 10, 2013. 7. 26, 2024. 2. 8.〉1. 삭제〈2013. 7. 26〉2. 높이 10미터 이하인 부분: 인접 대지경계선부터 1.5미터 이상 <개정 2024. 4. 9, 2026. 12. 17.>3. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상  <개정 2024. 4. 9, 2026. 12. 17.>4. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <신설 2026. 12. 17.>\n⑦ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북방향(정남방향으로 적용토록 한 지역의 경우에는 정남방향)으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한하여 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는다.〈개정 2008. 6. 10, 개정 2024. 2. 8.〉",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196147",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
