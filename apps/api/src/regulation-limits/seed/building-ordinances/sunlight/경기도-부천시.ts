import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 부천시",
    "ordinanceTitle": "부천시 건축 조례",
    "officialId": "2144495",
    "promulgationNo": "4332",
    "effectiveFrom": "2026-07-06",
    "article": "제30조제1항",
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
      "article": "제30조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2007.11.15, 2013.05.13,2022.2.7.>1. <삭제 2013.05.13>2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상<단서삭제 2014.08.18> <개정 2016.4.4.,2022.2.7., 2024.6.3.>3. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2016.4.4., 2024.6.3.>\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에만 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정 2007.11.15, 2009.08.03>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2144495",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
