import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "강원특별자치도 춘천시",
    "ordinanceTitle": "춘천시 건축 조례",
    "officialId": "2175005",
    "promulgationNo": "2077",
    "effectiveFrom": "2026-10-01",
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
      "article": "제34조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "정북방향으로 건축이 금지된 공지에 접하는 경우",
        "정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우",
        "높이 2미터 이하의 담장"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "법 제61조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역이나 일반주거지역에서 법 제61조제1항에 따라 건축물을 건축하는 경우 건축물의 각 부분을 정북(正北) 방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2014.10.13., 2016.12.30., 2024.3.7.>\n1. 삭제<2013.7.18>\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상 <개정 2013.7.18, 2014.10.13., 2024.3.7.>\n3. 높이 10미터 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1 이상 <개정 2013.7.18, 2014.10.13., 2024.3.7.>\n④ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물이 다음 각 호의 어느 하나에 해당할 때에는 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니할 수 있다. <개정 2022.12.29.>\n1. 정북방향으로 건축이 금지된 공지에 접하는 경우\n2. 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우\n3. 높이 2미터 이하의 담장",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2175005",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
