import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 고성군",
    "ordinanceTitle": "고성군 건축 조례",
    "officialId": "1973561",
    "promulgationNo": "2914",
    "effectiveFrom": "2024-09-30",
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
      "article": "제29조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 도로ㆍ공원ㆍ광장ㆍ하천 등 건축이 금지된 공지에 접하는 대지인 경우.",
        "정북방향으로 접하고 있는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2010.4.21 조1981, 2014.10.13. 조 2155> <개정 2015.10.28.>\n1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상<개정 2024.4.11. 조2877>\n2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상<개정 2024.4.11. 조2877>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여 다음 각 호의 어느 하나에 해당하는 경우에는 제1항의 규정을 적용하지 아니한다.<신설 2010.4.21 조1981> <개정 2014.10.13. 조 2155>\n1. 정북방향으로 도로ㆍ공원ㆍ광장ㆍ하천 등 건축이 금지된 공지에 접하는 대지인 경우.<신설 2010.4.21 조1981>\n2. 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 <신설 2010.4.21 조1981>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1973561",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
