import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 계룡시",
    "ordinanceTitle": "계룡시 건축 조례",
    "officialId": "2179149",
    "promulgationNo": "1159",
    "effectiveFrom": "2026-10-15",
    "article": "제39조제1항",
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
      "article": "제39조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항 에 따라 전용주거지역 또는 일반주거지역안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각호에서 정하는 거리 이상을 띄어 건축하여야 한다.\n1. <삭제 2014.9.30>\n2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 <개정 2014.9.30., 2024.3.20.>\n3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물 각 부분의 높이의 2분의 1 <개정 2014.9.30., 2024.3.20.>\n⑤ 법 제61조제4항에 의하여 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북 방향으로 접하고 있는 인접대지의 소유자와 합의한 경우 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. [본항신설 2010.1.29], <개정, 2022.12.12.>\n\n[제37조에서 이동 2021.7.12.]",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179149",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
