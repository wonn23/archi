import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 부천시",
    "ordinanceTitle": "부천시 건축 조례",
    "officialId": "2144495",
    "promulgationNo": "4332",
    "effectiveFrom": "2026-07-06",
    "article": "제30조제1항",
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
      "article": "제30조제6항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지의 수평거리가 1.5미터 이상인 다세대주택은 영 제86조제3항제1호를 적용하지 아니한다.",
      "④ 영 제86조제3항제2호가목에 따라 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분의 높이의 0.8배(「주택법」제2조제20호에 따른 도시형 생활주택의 경우에는 0.5배 이상으로 한다. 다만, 도시형 생활주택 중 단지형 다세대는 4미터 이상으로서 0.25배) 이상으로 한다.",
      "⑤ 제4항에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상으로 한다."
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접 대지경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2007.11.15, 2013.05.13,2022.2.7.>1. <삭제 2013.05.13>2. 높이 10미터 이하인 부분은 인접 대지경계선으로부터 1.5미터 이상<단서삭제 2014.08.18> <개정 2016.4.4.,2022.2.7., 2024.6.3.>3. 높이 10미터를 초과하는 부분은 인접 대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2016.4.4., 2024.6.3.>\n⑥ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북방향으로 접하고 있는 대지 및 건축물의 소유자와 합의한 경우에만 법 제61조제1항부터 제3항까지의 규정을 적용하지 아니한다. <개정 2007.11.15, 2009.08.03>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2144495",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
