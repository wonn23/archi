import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 과천시",
    "ordinanceTitle": "과천시 건축 조례",
    "officialId": "2188371",
    "promulgationNo": "2210",
    "effectiveFrom": "2026-11-19",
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
    "exemption": null,
    "multiFamily": [
      "③ 영 제86조제3항 단서에 따라 다세대주택의 경우에는 제1항에 적합하여야 하는 것 이외에 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리는 2미터 이상으로 한다.",
      "④ 영 제86조제3항제2호에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다. 1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배. 다만, 도시형 생활주택 중 단지형 다세대주택은 4미터 이상으로서 0.7배)2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택 및 「도시 및 주거환경 정비법」에 따른 정비사업은 0.8배)"
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 전용주거지역과 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접 대지경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축해야 한다. <개정 2015.2.26., 2023.12.28., 2026. 11. 19.>1. <삭제 2013.8.2.>2. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터3. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터4. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분의 높이의 2분의 1",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188371",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
