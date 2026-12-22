import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전남광주통합특별시 담양군",
    "ordinanceTitle": "담양군 건축 조례",
    "officialId": "2159643",
    "promulgationNo": "3094",
    "effectiveFrom": "2026-08-10",
    "article": "제37조제1항",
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
      "article": "제37조제3항",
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
    "sourceText": "① 영 제86조제1항에 따른 일조권 확보를 위하여 정하는 건축물의 높이제한은 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 띄우는 거리는 다음 각 호의 기준과 같다. 다만, 담장ㆍ연면적 10제곱미터 이하인 부속건축물 및 영 제119조제1항제5호 다목 및 라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 그러하지 아니하다.  <개정 2020.7.10.>1. <삭제 2014.2.28>2. 높이 10미터 이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상 <개정 2014.2.28, 2023.12.22.>3. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 당해 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014.2.28, 2023.12.22.>\n③ 법 제61조제4항에 따른 2층 이하로서 높이가 8미터 이하인 건축물을 맞벽 건축하여 동시 시공하는 경우 제1항의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159643",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
