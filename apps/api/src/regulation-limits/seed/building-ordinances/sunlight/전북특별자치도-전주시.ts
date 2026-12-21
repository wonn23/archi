import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 전주시",
    "ordinanceTitle": "전주시 건축 조례",
    "officialId": "2098561",
    "promulgationNo": "4354",
    "effectiveFrom": "2025-12-26",
    "article": "제42조제1항",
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
      "article": "제42조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "② 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리 2미터 이상인 다세대주택은 영 제86조제3항제1호 규정을 적용하지 아니한다.",
      "③ 영 제86조제3항제2호 가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상을 띄어 건축하여야 한다.1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업의 경우에는 0.8배) 이상 2. 영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”란 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택, 「도시 및 주거환경정비법」제2조에 따른 정비사업 및「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업의 경우에는 0.8배) 이상",
      "⑤ 「전통시장 및 상점가 육성을 위한 특별법」 제53조 및 같은법 시행령 제31조에 따라 시장정비사업으로 공동주택을 갖춘 복합형 상가건물을 건축하는 경우에 건축물의 각 부분의 높이는 다음과 같다. 1. 일반주거지역 : 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접 대지경계선까지의 수평거리의 3배 이하2. 준공업지역 : 건축물 각 부분의 높이는 그 부분의 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 인접 대지 경계선까지의 수평거리의 4배 이하"
    ],
    "citedProvisions": [],
    "citesRepealedProvision": false,
    "sourceText": "① 전용주거지역이나 일반주거지역에서 일조 등의 확보를 위한 건축물의 각 부분을 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다.1. 높이 10미터 이하인 부분 : 인접 대지경계선으로부터 1.5미터 이상 <개정 2024.3.15.>2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상 <개정 2024.3.15.>\n④ 정북방향으로 접하고 있는 대지의 소유자와 합의한 2층 이하로서 높이가 8미터 이하인 건축물과 지상 1층으로서 연면적 10제곱미터 이하인 부속건축물에는 제1항부터 제3항까지의 규정을 적용하지 아니한다.",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098561",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
