import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 성주군",
    "ordinanceTitle": "성주군 건축조례",
    "officialId": "2077865",
    "promulgationNo": "2599",
    "effectiveFrom": "2025-10-02",
    "article": "제33조제1항",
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
      "article": "제33조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조",
      "영 제86조"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조 제1항 및 영 제86조 제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축할 경우에는 건축물의 각 부분을 정북방향으로 인접대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2013. 12. 26, 2015.11.12>\n1. <삭제 2013. 12. 26>\n2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2024.10.31.>\n3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물 각 부분의 높이의 2분의 1이상 <개정 2024.10.31.>\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물로 정북방향으로 접하는 대지소유자의 건축 동의가 있는 경우에는 제1항의 규정을 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2077865",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
