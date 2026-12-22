import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청남도 서산시",
    "ordinanceTitle": "서산시 건축 조례",
    "officialId": "1884433",
    "promulgationNo": "1867",
    "effectiveFrom": "2023-12-20",
    "article": "제36조제1항",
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
      "④ 다세대주택은 영 제86조제3항에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접 대지경계선까지의 수평거리가 1미터 이상 이격하여 건축하는 경우 영 제86조제3항제1호를 적용하지 않는다.",
      "⑤ 공동주택은 영 제86조제3항제2호가목 및 나목에 따라 다음 각호에 해당하는 거리 이상을 띄어 건축하여야 한다. 1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상 2. 1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상"
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북 방향으로의 인접대지경계선 으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축하여야 한다. <개정 2023. 12. 20.>1. <삭제 2013.9.25>2. 높이 10미터 이하인 부분 : 인접대지경계선으로부터 1.5미터<개정 2013.9.25>3. 높이 10미터를 초과하는 부분 : 인접대지경계선으로부터 당해 건축물 각 부분의 높이의 2분의 1<개정 2013.9.25>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1884433",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
