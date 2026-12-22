import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 여수시",
    "ordinanceTitle": "여수시 건축 조례",
    "officialId": "2161951",
    "promulgationNo": "2301",
    "effectiveFrom": "2026-08-14",
    "article": "제34조제1항",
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
      "article": "제34조제5항",
      "maxFloors": null,
      "maxHeightM": null,
      "conditions": [
        "2층 이하로서 높이가 8미터 이하인 건축물로서 맞벽 건축하여 동시 시공하는 경우",
        "단층 부속건축물로서 연면적의 합계가 10제곱미터 이하인 것(높이 3미터 이하인 것으로 한정한다)"
      ]
    },
    "multiFamily": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.<개정 2022. 4. 21.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터.<개정 2024. 3. 12.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1<개정 2024. 3. 12.>\n⑤ 법 제61조제4항에 따라 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니하는 건축물은 다음 각 호와 같다.1. 2층 이하로서 높이가 8미터 이하인 건축물로서 맞벽 건축하여 동시 시공하는 경우2. 단층 부속건축물로서 연면적의 합계가 10제곱미터 이하인 것(높이 3미터 이하인 것으로 한정한다)",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2161951",
    "verification": "SOURCE_CHECKED",
    "note": "면제 항의 층수·높이를 읽지 못했다"
  }
})
