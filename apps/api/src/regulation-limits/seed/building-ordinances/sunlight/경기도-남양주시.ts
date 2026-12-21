import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 남양주시",
    "ordinanceTitle": "남양주시 건축 조례",
    "officialId": "2188431",
    "promulgationNo": "2561",
    "effectiveFrom": "2026-11-19",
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
      "article": "제30조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "multiFamily": [
      "② 영 제86조제3항에 따라 다세대주택의 경우에는 제1항에 적합하여야 하며, 영 제86조제3항 단서에 따라 채광을 위한 창문이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리가 2미터 이상일 경우에는 영 제86조제3항제1호를 적용하지 아니한다.",
      "④ 영 제86조제3항제2호나목에서 “건축조례로 정하는 거리”란 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우에만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상인 거리를 말한다."
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역에서 건축하는 경우, 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2009.06.11, 2013.05.14., 2023. 11. 9.>1. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터 이상 <개정 2013.05.14, 2023. 11. 9.>2. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2013.05.14., 2023. 11. 9.>\n⑤ 법 제61조제4항에 따라 정북방향으로 접하여 있는 대지 및 건축물의 소유자와 합의한 경우 2층 이하로서 높이가 8미터 이하인 건축물은 일조권을 적용하지 아니한다. <항 신설 2014.12.04>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188431",
    "verification": "SOURCE_CHECKED",
    "note": null
  }
})
