import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상북도 영덕군",
    "ordinanceTitle": "영덕군 건축 조례",
    "officialId": "2183551",
    "promulgationNo": "2472",
    "effectiveFrom": "2027-01-01",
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
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따른 전용주거지역 또는 일반주거지역 안에서 일조권 확보를 위하여 건축물의 각 부분을 정북방향의 인접대지 경계선으로부터 띄워야 하는 거리는 다음 각 호와 같다. <개정 2018.04.12., 2023. 12. 29.>1. 삭제 <2014.4.7>2. 높이 10미터 이하인 부분: 인접대지경계선으로부터 1.5미터 이상 <개정 2014.4.7>3. 높이 10미터를 초과하는 부분: 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014.4.7>\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에는 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <신설 2025. 4. 7.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2183551",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
