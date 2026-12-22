import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 장흥군",
    "ordinanceTitle": "장흥군 건축 조례",
    "officialId": "2159333",
    "promulgationNo": "2853",
    "effectiveFrom": "2026-08-10",
    "article": "제43조제1항",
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
      "article": "제43조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우에는 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야한다. (다만, 담장ㆍ연면적  10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분의 경우에는 그러하지 아니한다.)<개정 2022. 2. 18.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터<개정 2024. 12. 30.>2. 높이 10미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1<개정 2024. 12. 30.>\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물은 맞벽으로 건축하여 동시에 시공하는 경우 제1항의 규정을 적용하지 않는다.<개정 2022. 2. 18.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159333",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
