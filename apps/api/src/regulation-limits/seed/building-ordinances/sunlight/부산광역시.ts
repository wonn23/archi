import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "부산광역시",
    "ordinanceTitle": "부산광역시 건축 조례",
    "officialId": "2112259",
    "promulgationNo": "7894",
    "effectiveFrom": "2026-02-25",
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
    "exemption": null,
    "multiFamily": [
      "④ 「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은 법 시행령 제31조에 따라 다음의 용도지역에 위치한 시장이 시장정비사업으로 공동주택을 갖춘 복합형상가건물을 건축하는 경우에는 다음 각 호에서 정하는 높이 이하로 한다. 1. 일반주거지역 : 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리의 3배 이하 2. 준주거지역·준공업지역 : 건축물의 각 부분의 높이는 그 부분의 채광을 위한 창문등이 있는 벽면으로부터 직각방향으로 인접대지경계선까지의 수평거리의 4배 이하"
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에서 “건축조례로 정하는 거리”란 다음 각 호의 어느 하나를 말한다.<개정 2002. 11. 28, 2006. 5. 10, 2008. 12. 31, 2010. 3. 3, 2013. 5. 22, 2015. 9. 23, 2024. 1. 3.>\n1. 삭제<2013. 5. 22>\n2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상<개정 2010. 3. 3, 2013. 5. 22, 2024. 1. 3.>\n3. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상<개정 2010. 3. 3, 2013. 5. 22, 2024. 1. 3.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2112259",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다 / 삭제된 호는 건너뛰었다"
  }
})
