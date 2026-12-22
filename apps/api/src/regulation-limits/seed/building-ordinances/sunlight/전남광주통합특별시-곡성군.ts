import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 곡성군",
    "ordinanceTitle": "곡성군 건축 조례",
    "officialId": "2059501",
    "promulgationNo": "2684",
    "effectiveFrom": "2025-07-14",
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
      "article": "제29조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "단층 부속건축물로서 바닥면적이 15제곱미터 이하인 것 (높이 3미터 이하인 것에 한정한다)",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2014.12.31., 2016.1.18., 2024.12.30.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.12.30.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1이상 <개정 2016.1.18., 2024.12.30.>3. <삭제 2014.12.31.>\n⑥ 법 제61조제4항에 따라 2층 이하이고 높이 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다. <개정 2016.1.18.>1. 단층 부속건축물로서 바닥면적이 15제곱미터 이하인 것 (높이 3미터 이하인 것에 한정한다)2. 정북방향으로 접하는 대지의 소유자와 합의한 경우3. 높이 2.5미터 이하의 담장과 높이 4미터 이하의 대문",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2059501",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
