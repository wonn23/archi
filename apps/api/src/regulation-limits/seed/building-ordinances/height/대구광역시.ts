import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "대구광역시",
    "ordinanceTitle": "대구광역시 도시계획 조례",
    "officialId": "2128915",
    "promulgationNo": "6487",
    "effectiveFrom": "2026-05-11",
    "clauses": [
      {
        "article": "제34조",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제4호"
        ],
        "scope": {
          "zones": [
            "제2종일반주거지역"
          ]
        },
        "condition": {
          "manual": "경관관리 등을 위하여 시도시계획위원회 심의를 거쳐 지정ㆍ고시하는 구역(제4호 각 목의 경우에는 심의를 거쳐 완화할 수 있음)"
        },
        "effect": {
          "maxFloors": "12"
        },
        "obligation": "필수",
        "sourceText": "제34조(제2종일반주거지역 안에서 건축할 수 있는 건축물) ① 제2종일반주거지역 안에서 영 별표 5 제1호 및 제2호의 단서규정에 따라 건축할 수 있는 건축물의 층수는 다음 각 호와 같다. 단서삭제 1. 삭제 2. 삭제\n3. 경관관리 등을 위하여 필요한 경우에는 시도시계획위원회 심의를 거쳐 지정ㆍ고시하는 구역 안에서의 건축물의 층수는 12층 이하로 한다.[신설 2011. 8. 1 조례 제4273호]",
        "note": null
      },
      {
        "article": "제51조제2항제2호",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구 안에서 건축하는 건축물의 높이ㆍ규모 등에 관한 사항은 다음 각 호와 같다.\n건축물의 높이 등: 3층 및 12미터 이하(지붕의 모양이 경사지붕 또는 곡면지붕으로서 처마선에서부터 지붕까지의 높이가 3미터 이하인 경우에는 높이 산정에서 제외함)",
        "note": null
      },
      {
        "article": "제51조제2항제2호",
        "kind": "한도",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "영 제72조제2항에 따라 자연경관지구 안에서 건축하는 건축물의 높이ㆍ규모 등에 관한 사항은 다음 각 호와 같다.\n건축물의 높이 등: 3층 및 12미터 이하(지붕의 모양이 경사지붕 또는 곡면지붕으로서 처마선에서부터 지붕까지의 높이가 3미터 이하인 경우에는 높이 산정에서 제외함)",
        "note": "경사·곡면지붕의 처마선부터 지붕까지 3미터 이하는 높이에 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "대구광역시",
    "ordinanceTitle": "대구광역시 건축 조례",
    "officialId": "2181437",
    "promulgationNo": "6551",
    "effectiveFrom": "2026-11-12",
    "clauses": [
      {
        "article": "제32조제4항제2호",
        "kind": "조건부한도",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제27조의2제4항"
        ],
        "scope": null,
        "condition": {
          "manual": "공개 공지등을 설치하는 경우"
        },
        "effect": {
          "relaxation": {
            "maxRatio": "6/5",
            "formula": "1 + 공개공지등면적 ÷ 대지면적"
          }
        },
        "obligation": "필수",
        "sourceText": "영 제27조의2제4항에 따른 건축기준의 완화는 다음 각 호를 적용한다. 다만, 다른 법령 및 조례에 따라 공개공지에 대하여 완화를 받은 경우와 법 제42조에 따른 조경 면적은 제외하며, 최대 완화비율은 적용기준의 1.2배까지로 한다.\n높이제한의 완화 :〔1+(공개공지면적/대지면적)〕×법 제60조에 따른 높이제한 기준",
        "note": null
      },
      {
        "article": "제38조제2항제3호",
        "kind": "한도",
        "metric": "맞벽층수",
        "delegatedBy": [
          "건축법 시행령 제81조제4항"
        ],
        "scope": {
          "siteTypes": [
            "맞벽건축"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "5"
        },
        "obligation": "필수",
        "sourceText": "영 제81조제4항에 따라 맞벽건축을 하고자 하는 경우에는 다음 각 호의 전부에 해당하는 기준에 적합하게 건축을 하여야 한다.\n맞벽건축물의 층수 : 5층 이하일 것",
        "note": null
      },
      {
        "article": "제39조제1항",
        "kind": "위임",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "① 법 제60조제2항에 따라 다음 각 호의 지역, 지구 및 구역안에서 도시관리를 위하여 필요한 경우 시장은 가로구역별 건축물의 최고높이를 정할 수 있다.\n1. 일반주거지역\n2. 준주거지역\n3. 상업지역\n4. 시가지경관지구 \n5. 「국토의 계획 및 이용에 관한 법률」 제51조에 따른 지구단위계획구역",
        "note": "높이 값은 따로 지정·공고하거나 다른 계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "제39조제2항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "② 제1항에 따라 가로구역별 높이를 지정하여 공고하려면 공고안을 작성하여 15일 이상 주민에게 공람한 후 시 위원회의 심의를 거쳐야 한다. 이를 변경할 때에도 또한 같다.",
        "note": null
      },
      {
        "article": "제39조제3항",
        "kind": "절차",
        "metric": "가로구역최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "siteTypes": [
            "가로구역별최고높이지정구역"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "③ 제2항에 따라 동일한 가로구역안에서 높이를 정하는 때에는 건축물의 용도 및 형태에 따라 건축물의 높이를 다르게 정할 수 있다.",
        "note": null
      },
      {
        "article": "제39조제4항",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "④ 법 제60조제2항에 따라 제1종전용주거지역안에서의 건축물의 최고 높이는 2층 이하 또는 8미터 이하로 한다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제39조제4항",
        "kind": "한도",
        "metric": "최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightM": "8"
        },
        "obligation": "필수",
        "sourceText": "④ 법 제60조제2항에 따라 제1종전용주거지역안에서의 건축물의 최고 높이는 2층 이하 또는 8미터 이하로 한다.",
        "note": "원문이 층수와 높이를 '또는'으로 이어 적음. 둘 중 하나만 지키면 되는지 확인해야 함"
      },
      {
        "article": "제39조제4항 단서",
        "kind": "적용제외",
        "metric": "최고층수",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": {
          "any": [
            {
              "manual": "1층의 바닥이 지표면으로부터 0.5미터를 넘는 높이에 있는 건축물로서 그 0.5미터를 넘는 높이에 8미터를 가산한 높이가 12미터 이하인 건축물"
            },
            {
              "manual": "지붕의 경사가 3:10 이상인 건축물로서 높이 12미터 이하인 건축물"
            },
            {
              "manual": "주택외의 용도에 쓰이는 건축물(주택의 용도와 다른 용도가 복합된 건축물을 제외한다)로서 높이 12미터 이하인 건축물"
            }
          ]
        },
        "effect": {
          "notApplied": [
            "최고층수"
          ]
        },
        "obligation": "필수",
        "sourceText": "다만, 다음 각 호의 어느 하나에 해당하는 경우에는 그러하지 아니하다.\n1. 1층의 바닥이 지표면으로부터 0.5미터를 넘는 높이에 있는 건축물로서 그 0.5미터를 넘는 높이에 8미터를 가산한 높이가 12미터 이하인 건축물\n2. 지붕의 경사가 3:10 이상인 건축물로서 높이 12미터 이하인 건축물\n3. 주택외의 용도에 쓰이는 건축물(주택의 용도와 다른 용도가 복합된 건축물을 제외한다)로서 높이 12미터 이하인 건축물",
        "note": "높이는 각 호의 조건부한도로 정함"
      },
      {
        "article": "제39조제4항제1호",
        "kind": "조건부한도",
        "metric": "최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": {
          "manual": "1층의 바닥이 지표면으로부터 0.5미터를 넘는 높이에 있는 건축물로서 그 0.5미터를 넘는 높이에 8미터를 가산한 높이가 12미터 이하인 건축물"
        },
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "1층의 바닥이 지표면으로부터 0.5미터를 넘는 높이에 있는 건축물로서 그 0.5미터를 넘는 높이에 8미터를 가산한 높이가 12미터 이하인 건축물",
        "note": "1층 바닥 높이에 8m를 더한 값이 12m 이하여야 함"
      },
      {
        "article": "제39조제4항제2호",
        "kind": "조건부한도",
        "metric": "최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": {
          "manual": "지붕의 경사가 3:10 이상인 건축물로서 높이 12미터 이하인 건축물"
        },
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "지붕의 경사가 3:10 이상인 건축물로서 높이 12미터 이하인 건축물",
        "note": null
      },
      {
        "article": "제39조제4항제3호",
        "kind": "조건부한도",
        "metric": "최고높이",
        "delegatedBy": [
          "건축법 제60조제2항"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": {
          "manual": "주택외의 용도에 쓰이는 건축물(주택의 용도와 다른 용도가 복합된 건축물을 제외한다)로서 높이 12미터 이하인 건축물"
        },
        "effect": {
          "maxHeightM": "12"
        },
        "obligation": "필수",
        "sourceText": "주택외의 용도에 쓰이는 건축물(주택의 용도와 다른 용도가 복합된 건축물을 제외한다)로서 높이 12미터 이하인 건축물",
        "note": null
      }
    ]
  }
])
