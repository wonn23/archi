import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 울릉군",
    "ordinanceTitle": "울릉군 건축 조례",
    "officialId": "1770513",
    "promulgationNo": "2087",
    "effectiveFrom": "2022-12-30",
    "article": "제34조제1항",
    "tiers": [
      {
        "heightFromM": null,
        "heightToM": "9",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "1.5"
        }
      },
      {
        "heightFromM": "9",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제34조제4항",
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
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항의 규정에 의하여 주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각호에서 정하는 거리이상 띄어 건축하여야 한다.1. 높이 9미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상2. 높이 9미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물의 각 부분 높이의 2분의 1이상3. <삭제>\n④ 법 제61조제4항의 규정에 의하여 2층이하로서 높이가 8미터이하인 건축물로 정북방향으로 접하는 대지소유자의 건축 동의가 있는 경우에는 제1항의 규정을 적용하지 아니할 수 있다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1770513",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
