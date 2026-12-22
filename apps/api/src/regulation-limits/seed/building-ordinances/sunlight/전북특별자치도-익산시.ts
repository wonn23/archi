import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 익산시",
    "ordinanceTitle": "익산시 건축조례",
    "officialId": "2037215",
    "promulgationNo": "2646",
    "effectiveFrom": "2025-05-14",
    "article": "제36조제1항",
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
      "article": "제36조제4항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "담장과 연면적 10제곱미터 이하인 부속건축물의 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항의 규정에 의하여 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 「택지개발촉진법」 제3조에 의한 택지개발 예정지구,「도시 및 주거환경정비법」제4조의 규정에 의한 정비구역의 지정구역과, 「국토의계획 및 이용에 관한 법률」제51조에 의한 지구단위계획구역의 지정구역 국토교통부령이 정하는 구역안에 건축하는 건축물은 정남방향으로 띄어 건축할 수 있다. <개정 2004.07.27, 2006.09.15, 2018.09.14, 2023.12.29., 2025.05.14.>1. 삭 제 <2013.05.13>2. 높이 10미터이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <단서신설 2013.05.13, 개정 2013.05.13>3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물의 각부분의 높이의 2분의 1이상 <개정 2013.05.13>\n④ 법 제61조제4항의 규정에서 “당해 지방자치단체의 조례가 정하는 바”라 함은 다음 각 호의 어느 하나에 해당하는 경우를 말한다. <개정 2006.09.15, 2010.01.15>1. 담장과 연면적 10제곱미터 이하인 부속건축물의 경우 <개정 2006.09.15>2. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2037215",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다 / 면제 항의 층수·높이를 읽지 못했다"
  }
})
