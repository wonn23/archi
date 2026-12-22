import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 울진군",
    "ordinanceTitle": "울진군 건축조례",
    "officialId": "2188599",
    "promulgationNo": "2808",
    "effectiveFrom": "2026-11-19",
    "article": "제26조제1항",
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
      "article": "제26조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 전용주거지역과 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄워야 하는 거리는 다음 각 호와 같다. <개정 2014.12.31, 단서 삭제 2016.12.26.>1. 삭제 <2014.12.31>2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정, 2024. 9. 27.>3. 높이 10미터를 초과부분: 인접대지 경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<개정, 2024. 9. 27.>\n⑤ 법 제61조제4항의 규정에 의하여 2층 이하로서 높이가 8미터 이하인 건축물로서 분양을 위한 건축물이 아닌 단독주택에 한하여 정북방향으로 접하는 대지의 소유주와 합의한 경우에는 제1항부터 제3항까지의 규정을 적용하지 아니 할 수 있다. <개정, 2024. 9. 27.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188599",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
