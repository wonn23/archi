import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "경기도 수원시",
    "ordinanceTitle": "수원시 건축 조례",
    "officialId": "2172399",
    "promulgationNo": "4920",
    "effectiveFrom": "2026-10-01",
    "article": "제41조제1항",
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
      "article": "제41조제5항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": []
    },
    "clauses": [
      {
        "article": "제41조제2항",
        "kind": "한도",
        "metric": "채광창이격",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": {
          "buildingUses": [
            "다세대주택"
          ]
        },
        "condition": null,
        "effect": {
          "minDistanceM": "2"
        },
        "obligation": "필수",
        "sourceText": "② 영 제86조제3항 단서 규정에 따라 다세대 주택의 경우에는 채광을 위한 창문 등이 있는 벽면에서 직각방향으로 인접대지 경계선까지의 수평거리가 2미터 이상일 경우 영 제86조제3항제1호를 적용하지 아니한다. (개정 2015.12.31)(개정 2020.10.05)",
        "note": null
      },
      {
        "article": "제41조제3항",
        "kind": "미구조화",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "영 제86조제3항제2호가목에 따라 채광을 위한 창문 등이 있는 벽면으로부터 직각방향으로 건축물 각 부분 높이의 1배 이상으로 한다. 다만, 「주택법」 제2조에 따른 도시형 생활주택, 공동주택 리모델링,「도시 및 주거환경정비법」제2조에 따른 정비사업 및「빈집 및 소규모주택 정비에 관한 특례법」 제2조에 따른 소규모주택정비사업은은 0.8배(공동주택 리모델링 및 정비사업의 측벽은 0.5배) 이상으로 한다.",
        "note": "거리 비율을 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제41조제4항",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "1/1",
          "urbanHousingHeightRatio": "4/5",
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "제3항에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배 이상으로 한다. 다만, 「주택법」제2조에 따른 도시형 생활주택과 위원회의 심의를 받은 정비사업은 낮은 건축물 각 부분의 높이의 0.8배 이상으로 한다.",
        "note": null
      },
      {
        "article": "제41조제4항 예외1",
        "kind": "조건부한도",
        "metric": "인동거리",
        "delegatedBy": [
          "건축법 시행령 제86조제3항"
        ],
        "scope": null,
        "condition": {
          "all": [
            {
              "manual": "서로 마주보는 건축물 중 높은 건축물(두 동의 축이 시계방향으로 정동에서 정서 방향)의 주된 개구부가 낮은 건축물을 향하는 경우"
            },
            {
              "manual": "「주택법」제2조에 따른 도시형 생활주택과 위원회의 심의를 받은 정비사업"
            }
          ]
        },
        "effect": {
          "baseBuilding": "LOWER",
          "heightRatio": "4/5",
          "urbanHousingHeightRatio": null,
          "minDistanceM": "10"
        },
        "obligation": "필수",
        "sourceText": "제3항에도 불구하고 서로 마주보는 건축물 중 높은 건축물(높은 건축물을 중심으로 마주보는 두 동의 축이 시계방향으로 정동에서 정서방향인 경우만 해당한다)의 주된 개구부(거실과 주된 침실이 있는 부분의 개구부를 말한다)의 방향이 낮은 건축물을 향하는 경우에는 10미터 이상으로서 낮은 건축물 각 부분의 높이의 1배 이상으로 한다. 다만, 「주택법」제2조에 따른 도시형 생활주택과 위원회의 심의를 받은 정비사업은 낮은 건축물 각 부분의 높이의 0.8배 이상으로 한다.",
        "note": null
      }
    ],
    "citedProvisions": [
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지 경계선으로부터 다음 각 호의 어느 하나에서 정하는 거리 이상 띄어 건축하여야 한다. (개정 2011.04.01)(개정 2013.06.14) 〈단서삭제 2015.12.31〉\n1.〈삭제 2013.02.05〉\n2. 높이 10미터 이하인 부분 : 인접대지 경계선으로부터 1.5미터 이상 (개정 2013.02.05) (개정 2024.03.18)\n3. 높이 10미터를 초과하는 부분 : 인접대지 경계선으로부터 해당 건축물의 각 부분 높이의 2분의 1 이상 (개정 2013.02.05) (개정 2024.03.18)\n⑤ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물에 대하여는 정북방향으로 접하고 있는 인접대지의 소유자와 합의한 경우 제1항의 규정을 적용하지 아니한다. 〈신설 2015.12.31〉",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2172399",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
