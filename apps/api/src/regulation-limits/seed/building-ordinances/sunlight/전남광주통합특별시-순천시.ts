import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 순천시",
    "ordinanceTitle": "순천시 건축 조례",
    "officialId": "2139759",
    "promulgationNo": "2903",
    "effectiveFrom": "2026-07-01",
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
      "article": "제32조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한한다)",
        "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 영 제86조 제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각호에서 정하는 거리 이상 띄어 건축하여야 한다. <개정 2013. 12. 31., 2024. 9. 23.>1. 삭제 <2013. 12. 31.>2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1\n⑥ 2층 이하로서 높이가 8미터 이하인 건축물에 대하여서는 법 제61조 제1항 내지 제3항의 규정을 적용하지 않는 건축물은 다음 각호와 같다. <개정 2009. 1. 9., 2010. 2. 10.>1. 단층 부속건축물로서 바닥면적이 10제곱미터 이하인 것(높이 3미터 이하인 것에 한한다)2. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2139759",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
