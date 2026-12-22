import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 장성군",
    "ordinanceTitle": "장성군 건축 조례",
    "officialId": "2179557",
    "promulgationNo": "2851",
    "effectiveFrom": "2026-10-23",
    "article": "제48조제1항",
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
        "heightToM": "17",
        "distance": {
          "kind": "FIXED_M",
          "valueM": "5"
        }
      },
      {
        "heightFromM": "17",
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": {
      "article": "제48조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 일조 등의 확보를 위하여 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니하다.<개정 2026. 10. 23.>1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024. 3. 18., 2026. 10. 23.>2. 높이 10미터 초과 17미터 이하인 부분 : 인접 대지경계선으로부터 5미터 이상<개정 2024. 3. 18., 2026. 10. 23.>3. 높이 17미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상<신설 2026. 10. 23.>\n③ 법 제61조제4항에 따른 2층 이하로서 높이가 8미터 이하인 건축물은 맞벽 건축하여 동시 시공하는 경우 제1항의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179557",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
