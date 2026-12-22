import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 포천시",
    "ordinanceTitle": "포천시 건축 조례",
    "officialId": "2095735",
    "promulgationNo": "1840",
    "effectiveFrom": "2025-12-22",
    "article": "제29조제1항",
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
      "article": "제29조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2006.4.17, 2007.1.10, 2013.9.27, 2019.7.3.,2022.4.13., 2024.2.21., 2025.12.22.>1. 삭제 <2013.9.27>2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2013.9.27>3. 높이 10미터를 초과하는 부분: 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상<개정 2006.4.17, 2013.9.27>\n⑤ 법 제61조제4항에 따라 정북방향으로 접하고 있는 대지의 소유자와 합의한 2층 이하로서 높이가 8미터 이하인 건축물에 대해서는 제1항의 규정을 적용하지 않는다. <개정 2013.9.27.,2022.4.13.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2095735",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
