import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 안산시",
    "ordinanceTitle": "안산시 건축 조례",
    "officialId": "2187687",
    "promulgationNo": "3112",
    "effectiveFrom": "2026-11-18",
    "article": "제32조제1항",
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
      "article": "제32조제7항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "③ 영 제86조제3항에 따라 다세대주택의 경우에는 제1항에 적합하여야 하는 외에 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리가 1미터 이상일 경우 영 제86조제3항제1호를 적용하지 아니한다.",
      "⑥ 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조제1항에 따라 일반주거지역에 있는 시장이 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에는 건축물의 각 부분 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접대지 경계선까지의 수평거리의 3배로 한다."
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. 다만,「국토의 계획 및 이용에 관한 법률」 제51조에 따라 지정된 지구단위계획구역에서는 지구단위계획에서 정한 방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상을 띄어 건축하여야 한다.1. <삭제 2013.3.29.>2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상<개정 2013.3.29., 2024. 2. 14.>3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1이상<개정 2013.3.29., 2024. 2. 14.>\n⑦ 법 제61조제4항에 따라 정북방향으로 접하여 있는 대지 및 건축물의 소유자와 합의한 경우 2층 이하로서 높이가 8미터 이하인 건축물은 제1항 본문을 적용하지 아니한다.<신설 2015.11.23.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2187687",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
