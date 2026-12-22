import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 구례군",
    "ordinanceTitle": "구례군 건축 조례",
    "officialId": "1901619",
    "promulgationNo": "2572",
    "effectiveFrom": "2023-12-28",
    "article": "제31조제1항",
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
      "article": "제31조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "단층 부속건축물로서 바닥면적이 15제곱미터이하인 것(높이 3미터이하인 것에 한한다)",
        "높이 2.5미터이하의 담장과 4미터이하의 대문",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 다음 각 호에 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2023. 12. 28.>1. 삭제 <2013. 9. 9.>2. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터이상 (개정 2013. 9. 09.)3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1이상 (개정 2013. 9. 09.)\n⑥ 법 제61조제4항에 따라 2층 이하이고 높이가 8미터 이하인 건축물로서 다음 각 호의 어느 하나에 해당하는 경우에는 제1항을 적용하지 아니한다.1. 단층 부속건축물로서 바닥면적이 15제곱미터이하인 것(높이 3미터이하인 것에 한한다)2. 높이 2.5미터이하의 담장과 4미터이하의 대문3. 정북방향으로 접하는 대지의 소유자와 합의한 경우",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1901619",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
