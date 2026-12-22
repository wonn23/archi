import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "전북특별자치도 완주군",
    "ordinanceTitle": "완주군 건축 조례",
    "officialId": "2085641",
    "promulgationNo": "3460",
    "effectiveFrom": "2025-11-13",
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
      "③ 영 제86조제3항 단서에 따라 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지경계선까지 수평거리가 2미터 이상인 다세대 주택인 경우 영 제86조제3항제1호를 적용하지 아니한다.",
      "④ 영 제86조제3항제2호가목 및 나목에 따라 같은 대지에서 두 동 이상 건축물이 마주보고 있는 경우에 건축물 각 부분 사이 거리는 다음 각 목의 거리 이상을 띄어 건축하여야 한다. 1. 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이 1배(도시형 생활주택 경우 0.8배)이상 2. 제1호에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서 방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배(도시형 생활주택의 경우에는 0.8배) 이상"
    ],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 일조확보를 위하여 조례로 정하는 건축물 높이제한은 다음 각 호와 같다.<개정 2013.6.27, 2016.9.29, 2017.5.11, 2024.3.21>\n1. 높이 10미터 이하인 부분 : 1.5미터 이상\n2. 높이 10미터를 초과하는 부분 : 인접 대지경계선으로부터 해당 건축물 각 부분 높이의 2분의 1 이상\n3. 삭제 <2013.6.27>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2085641",
    "verification": "SOURCE_CHECKED",
    "note": "정북방향 문구가 없어 영 제86조제1항·법 제61조제1항을 인용한 일조 조로 골랐다 / 삭제된 호는 건너뛰었다"
  }
})
