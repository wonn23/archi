import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 광명시",
    "ordinanceTitle": "광명시 건축 조례",
    "officialId": "2162101",
    "promulgationNo": "3418",
    "effectiveFrom": "2026-08-14",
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
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조",
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향(광명토지구획정리사업 지구내에 별표 2에서 정하는 대지에 건축하는 건축물은 정남방향)으로의 인접대지 경계선으로부터 다음 각 호에 정하는 거리 이상을 띄어 건축하여야 한다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호에 따라 높이에 산입되지 아니하는 부분의 경우에는 그러하지 아니하다.〈개정 2023. 12. 28〉1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물 각 부분 높이의 2분의1 이상\n④ 법 제61조제4항에 따라 2층 이하로써 높이가 8미터 이하인 건축물에 대하여는 정북방향(건축조례에서 정남방향을 적용토록 한 지역의 경우에는 정남방향)으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에 한하여 제1항을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2162101",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
