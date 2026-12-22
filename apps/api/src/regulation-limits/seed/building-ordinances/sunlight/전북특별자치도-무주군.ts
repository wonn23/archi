import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 무주군",
    "ordinanceTitle": "무주군 건축 조례",
    "officialId": "2193435",
    "promulgationNo": "2875",
    "effectiveFrom": "2026-12-09",
    "article": "제35조제1항",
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
      "article": "제35조제4항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "⑤ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지 경계선까지의 수평거리가 2미터 이상인 다세대주택에는 같은 항 제1호를 적용하지 않는다.",
      "⑥ 영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동(棟) 이상의 건축물이 서로 마주보고 있는 경우(한 동의 건축물 각 부분이 서로 마주보고 있는 경우를 포함한다)에 건축물 각 부분 사이의 거리는 다음 각 호의 거리 이상이어야 한다. 1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상"
    ],
    "citedProvisions": [
      "법 제61조제1항"
    ],
    "citesRepealedProvision": false,
    "sourceText": "① 법 제61조제1항에 따라 일조 등의 확보를 위하여 정북방향의 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2024.3.12., 2026.12.9.>1. 높이 10미터 이하인 부분: 인접 대지경계선으로부터 1.5미터 이상2. 높이 10미터 초과 17미터 이하인 부분: 인접 대지경계선으로부터 5미터 이상3. 높이 17미터를 초과하는 부분: 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n④ 법 제61조제4항에 따라 2층 이하이고 높이가 8미터 이하인 건축물로서 정북방향으로 접하고 있는 대지의 소유자와 합의한 경우에는 같은 조 제1항을 적용하지 않는다. <개정 2021.12.30., 2026.12.9.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193435",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
