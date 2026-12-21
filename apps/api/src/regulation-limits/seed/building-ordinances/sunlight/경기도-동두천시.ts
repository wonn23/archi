import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 동두천시",
    "ordinanceTitle": "동두천시 건축 조례",
    "officialId": "2127711",
    "promulgationNo": "2635",
    "effectiveFrom": "2026-05-06",
    "article": "제32조제1항",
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
      "② 영제86조제3항 단서에 따라 다세대주택을 건축하는 경우 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리 2미터(다만, 2층 이하로서 3세대 이하인 경우는 1미터)이상으로 한다.",
      "③ 영 제86조제3항제2호가목에 따라 같은 대지에서 두 동 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 0.8배 (도시형 생활주택의 경우에는 0.5배)이상 띄어야 한다.",
      "④ 영 제86조제3항제2호나목에 따라 제3항에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상 띄어야 한다."
    ],
    "citedProvisions": [
      "영 제86조제1항",
      "영 제86조제2항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로 인접대지 경계선으로부터 다음 각 호에서 정하는 거리 이상 띄어 건축하여야 한다. 다만, 영 제86조제2항제1호라목에 따라 지정공고한 구역은 제외한다. <개정 2016. 7. 13.>1. <삭 제 2013.7.31>2. 높이 10미터이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상<개정 2013.7.31, 2023.11.22.>3. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 당해 건축물의 높이 2분의 1 이상<개정 2013.7.31, 2023.11.22.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2127711",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
