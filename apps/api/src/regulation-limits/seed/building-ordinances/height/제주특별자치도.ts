import {defineHeightClauses} from '@/regulation-limits/seed/building-ordinances/height-clause'

/** 법제처 현행 조례 원문(조문·별표)에서 읽은 높이·층수 조문. 고칠 때는 원문과 대조한다. */
export default defineHeightClauses([
  {
    "jurisdiction": "제주특별자치도",
    "ordinanceTitle": "제주특별자치도 도시계획 조례",
    "officialId": "2096577",
    "promulgationNo": "4164",
    "effectiveFrom": "2025-12-24",
    "clauses": [
      {
        "article": "제43조제3항제1호",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구",
            "특화경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "2"
        },
        "obligation": "필수",
        "sourceText": "경관지구에서 건축하는 건축물의 높이는 다음 각 호의 어느 하나와 같다.\n자연경관지구와 해안변에 지정된 특화경관지구: 2층(10미터) 이하",
        "note": null
      },
      {
        "article": "제43조제3항제1호",
        "kind": "한도",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "자연경관지구",
            "특화경관지구"
          ]
        },
        "condition": null,
        "effect": {
          "maxHeightM": "10"
        },
        "obligation": "필수",
        "sourceText": "경관지구에서 건축하는 건축물의 높이는 다음 각 호의 어느 하나와 같다.\n자연경관지구와 해안변에 지정된 특화경관지구: 2층(10미터) 이하",
        "note": null
      },
      {
        "article": "제43조제4항",
        "kind": "절차",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제72조제2항"
        ],
        "scope": {
          "siteTypes": [
            "경관지구"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "재량",
        "sourceText": "④ 제3항에도 불구하고 도지사가 경관의 보호에 지장이 없다고 인정하여 경관위원회의 심의를 거친 경우에 건축물의 높이는 130퍼센트 또는 1개층 이내에서 완화하여 적용할 수 있다.",
        "note": null
      },
      {
        "article": "제45조",
        "kind": "위임",
        "metric": "최고높이",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제74조"
        ],
        "scope": {
          "siteTypes": [
            "고도지구"
          ]
        },
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "제주특별법 제406조제9항과 법 제76조제2항에 따라 고도지구에서는 도시관리계획으로 정한 높이를 초과하는 건축물을 건축할 수 없다. 다만, 소규모주택정비사업 및 공공주택건설사업인 경우에는 그러하지 아니한다.",
        "note": "고도지구 높이는 도시·군관리계획으로 정함(이 조례에 값 없음)"
      },
      {
        "article": "별표 6",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제1호"
        ],
        "scope": {
          "zones": [
            "제1종전용주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 6] 제1종 전용주거지역에서 건축할 수 있는 건축물 (제42조제1항제1호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 8",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제3호"
        ],
        "scope": {
          "zones": [
            "제1종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "7"
        },
        "obligation": "필수",
        "sourceText": "[별표 8] 제1종 일반주거지역에서 건축할 수 있는 건축물(제42조제1항제3호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 7층 이하의 건축물에 한정한다. 다만, 10년 이상 임대를 목적으로 건설하는 민간임대주택 또는 공공임대주택은 10층 이하로 하며, 이 경우 제45조를 적용하지 아니한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 8 예외1",
        "kind": "조건부한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제3호"
        ],
        "scope": {
          "zones": [
            "제1종일반주거지역"
          ]
        },
        "condition": {
          "manual": "10년 이상 임대를 목적으로 건설하는 민간임대주택 또는 공공임대주택"
        },
        "effect": {
          "maxFloors": "10"
        },
        "obligation": "필수",
        "sourceText": "[별표 8] 제1종 일반주거지역에서 건축할 수 있는 건축물(제42조제1항제3호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 7층 이하의 건축물에 한정한다. 다만, 10년 이상 임대를 목적으로 건설하는 민간임대주택 또는 공공임대주택은 10층 이하로 하며, 이 경우 제45조를 적용하지 아니한다.",
        "note": null
      },
      {
        "article": "별표 9",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제4호"
        ],
        "scope": {
          "zones": [
            "제2종일반주거지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "25"
        },
        "obligation": "필수",
        "sourceText": "[별표 9] 제2종 일반주거지역에서 건축할 수 있는 건축물(제42조제1항제4호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 25층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 19",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제14호"
        ],
        "scope": {
          "zones": [
            "보전녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "〔별표 19〕 보전녹지지역에서 건축할 수 있는 건축물(제42조제1항제14호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 20",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제15호"
        ],
        "scope": {
          "zones": [
            "생산녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 20] 생산녹지지역에서 건축할 수 있는 건축물(제42조제1항제15호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 21",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제16호"
        ],
        "scope": {
          "zones": [
            "자연녹지지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "[별표 21] 자연녹지지역에서 건축할 수 있는 건축물(제42조제1항제16호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 4층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 22",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제17호"
        ],
        "scope": {
          "zones": [
            "보전관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 22] 보전관리지역에서 건축할 수 있는 건축물(제42조제1항제17호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 23",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제18호"
        ],
        "scope": {
          "zones": [
            "생산관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 23] 생산관리지역에서 건축할 수 있는 건축물(제42조제1항제18호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 24",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제19호"
        ],
        "scope": {
          "zones": [
            "계획관리지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "4"
        },
        "obligation": "필수",
        "sourceText": "[별표 24] 계획관리지역에서 건축할 수 있는 건축물(제42조제1항제19호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 4층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 25",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제20호"
        ],
        "scope": {
          "zones": [
            "농림지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 25] 농림지역에서 건축할 수 있는 건축물(제42조제1항제20호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      },
      {
        "article": "별표 26",
        "kind": "한도",
        "metric": "최고층수",
        "delegatedBy": [
          "국토의 계획 및 이용에 관한 법률 시행령 제71조제1항제21호"
        ],
        "scope": {
          "zones": [
            "자연환경보전지역"
          ]
        },
        "condition": null,
        "effect": {
          "maxFloors": "3"
        },
        "obligation": "필수",
        "sourceText": "[별표 26] 자연환경보전지역에서 건축할 수 있는 건축물(제42조제1항제21호 관련)\n다음 각 호의 어느 하나에 해당하는 건축물로서 수질오염과 경관훼손의 우려가 없다고 인정되는 지역으로 3층 이하의 건축물에 한정한다.",
        "note": "별표 안에서 용도별로 더 낮은 층수를 정한 항목은 넣지 않음"
      }
    ]
  },
  {
    "jurisdiction": "제주특별자치도",
    "ordinanceTitle": "제주특별자치도 건축 조례",
    "officialId": "2158703",
    "promulgationNo": "4355",
    "effectiveFrom": "2026-08-07",
    "clauses": [
      {
        "article": "제11조제4항제3호나목",
        "kind": "미구조화",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제6조"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "도지사는 법 제5조제2항에 따라 완화 여부와 적용 범위를 결정할 때에는 다음 각 호의 기준을 지켜야 한다. \n제1항제9호 및 제15호의 경우\n해당 지역에 적용되는 법 제55조, 법 제56조, 법 제60조 및 법 제61조에 따른 기준을 100분의 140의 비율을 적용할 것. 다만, 제15호의 경우 법 제61조에 따른 기준을 100분의 160의 비율을 적용할 것으로 한다.",
        "note": "완화 비율이 여럿이라 하나로 읽지 못함. 원문을 확인해야 함"
      },
      {
        "article": "제28조제3항제3호",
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
        "sourceText": "제1항에 따른 지역에서 맞벽건축을 할 때 맞벽건축기준은 다음 각 호와 같다. 다만, 지구단위계획구역의 경우에는 해당 계획구역에서 정한 건축기준에 따른다.\n건축물의 층수: 맞벽되는 부분의 층수가 5층 이하로 할 것",
        "note": null
      },
      {
        "article": "제29조의2제1항",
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
        "sourceText": "① 도지사는 제주특별법 제408조제2항 및 법 제60조제1항에 따라 가로구역별로 건축물의 높이를 지정ㆍ공고할 때에는 다음 각 호의 사항을 고려하여야 한다.\n1. 도시관리계획 등의 토지이용계획\n2. 해당 가로구역이 접하는 도로의 너비\n3. 해당 가로구역의 상ㆍ하수도 등 간선시설의 수용능력\n4. 도시미관 및 경관계획\n5. 해당 도시의 장래 발전계획",
        "note": null
      },
      {
        "article": "제29조의2제2항",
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
        "sourceText": "② 도지사는 제1항에 따라 가로구역별 건축물의 높이를 지정하려면 위원회의 심의를 거쳐야 한다. 이 경우 주민의 의견청취 절차 등은 「토지이용규제 기본법」 제8조에 따른다.",
        "note": null
      },
      {
        "article": "제29조의2제3항",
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
        "sourceText": "③ 도지사는 같은 가로구역에서 건축물의 용도 및 형태에 따라 건축물의 높이를 다르게 정할 수 있다.",
        "note": null
      },
      {
        "article": "제32조제3항제2호",
        "kind": "미구조화",
        "metric": "높이완화",
        "delegatedBy": [
          "건축법 시행령 제27조의2제4항"
        ],
        "scope": null,
        "condition": null,
        "effect": null,
        "obligation": "필수",
        "sourceText": "제1항에 따른 건축물(제1항에 따른 건축물과 제1항에 해당되지 아니하는 건축물이 하나의 건축물로 복합된 경우를 포함한다)에 공개공지등을 설치하는 경우로서 제주특별법 제408조제2항 및 법 제43조제2항에 따라 법 제56조 및 법 제60조를 완화하여 적용하려는 경우에는 다음 각 호에 따른다. 다만, 산출된 완화 기준은 해당 지역의 용적률 또는 해당 건축물의 높이기준의 20퍼센트 이하로 한다.\n법 제60조에 따른 높이제한 완화: 다음 산식에 따라 산출된 높이 이하\n= 법 제60조에 따른 높이제한 기준 × [1+{공개공지 확보율 － 의무 설치 공개공지 확보율(의무대상이 아닌 경우에는 5)}÷100]",
        "note": "완화 산식이 그림으로 들어 있어 읽지 못함. 원문을 확인해야 함"
      }
    ]
  }
])
