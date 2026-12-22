import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경상남도 사천시",
    "ordinanceTitle": "사천시 건축조례",
    "officialId": "2177359",
    "promulgationNo": "2349",
    "effectiveFrom": "2026-10-08",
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
        "heightToM": null,
        "distance": {
          "kind": "HEIGHT_RATIO",
          "ratio": "1/2"
        }
      }
    ],
    "exemption": null,
    "multiFamily": [
      "③ 영 제86조제3항제2호 가목 및 나목에 따라 조례로 정하는 거리는 다음 각목과 같다. 가. 영 제 86조제3항제2호 가목에 따라 같은 대지 안에서 두 동 이상의 건축물이 서로 마주보고 있는 경우에 건축물 각 부분 사이의 거리는 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배 이상 띄어야 한다. 나. 가목에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.5배) 이상 띄어야 한다."
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항",
      "영 제119조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호에서 정하는 거리이상을 띄어서 건축하여야 한다.<개정 2010.2.26.>다만, 영 제119조제1항제5호라목에 따라 높이에 산입하지 아니하는 부분의 경우에는 이 규정을 적용하지 아니한다.1. <삭제 2013.12.23.>2. 높이 10미터 이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상 <개정 2013.12.23., 2023.12.21., 2024.3.21.>3. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 당해 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2013.12.23., 2023.12.21.>4. <삭제 2015.12.3.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2177359",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
