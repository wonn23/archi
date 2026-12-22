import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 해남군",
    "ordinanceTitle": "해남군 건축 조례",
    "officialId": "2049521",
    "promulgationNo": "3401",
    "effectiveFrom": "2025-07-01",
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
      "article": "제26조제6항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "주건축물과 별동이며 1층의 부속건축물로서 바닥면적이 10제곱미터 이하인 것",
        "높이가 3미터 이하인 담장과 대문",
        "1999년 5월 9일 이전에 지어진 건축물"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 건축물의 각 부분을 정북방향의 인접대지 경계선으로부터 띄어야 할 거리는 다음 각 호와 같다. <개정 2014. 7.31> <개정 2025. 7. 1.>1. <삭제 2014. 7.31>2. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상 <개정 2014. 7.31> <개정 2023. 12. 15.>3. 높이 10미터를 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014. 7.31> <개정 2023. 12. 15.>\n⑥ 법 제61조제4항의 규정에 따라 다음 각 호의 어느 하나에 해당하는 경우에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 않는다. <신설 2023. 4. 17.>1. 주건축물과 별동이며 1층의 부속건축물로서 바닥면적이 10제곱미터 이하인 것2. 높이가 3미터 이하인 담장과 대문3. 1999년 5월 9일 이전에 지어진 건축물",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2049521",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
