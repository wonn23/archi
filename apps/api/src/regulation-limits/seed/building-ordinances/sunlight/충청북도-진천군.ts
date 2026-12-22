import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "RESOLVED",
  "rule": {
    "jurisdiction": "충청북도 진천군",
    "ordinanceTitle": "진천군 건축 조례",
    "officialId": "2033237",
    "promulgationNo": "3221",
    "effectiveFrom": "2025-05-01",
    "article": "제27조제1항",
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
      "article": "제27조제3항",
      "maxFloors": "2",
      "maxHeightM": "8",
      "conditions": [
        "대지의 정북방향으로 건축이 금지된 공지가 접한 경우",
        "정북방향으로 접하는 대지의 소유자와 합의한 경우",
        "담장과 연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분"
      ]
    },
    "clauses": [],
    "citedProvisions": [
      "법 제61조제1항",
      "영 제86조제1항"
    ],
    "citesRepealedProvision": true,
    "sourceText": "① 법 제61조제1항 및 영 제86조제1항에 따라 전용주거지역 또는 일반주거지역 안에서 건축물을 건축하는 경우 건축물의 각 부분을 정북방향으로의 인접대지경계선으로부터 다음 각 호에서 정하는 거리 이상을 띄어 건축해야 한다. <개정 2015. 9. 30., 2022. 10. 4.>1. <삭제 2014.7.7>2. 높이 10미터 이하인 부분은 인접대지 경계선으로부터 1.5미터 이상 <개정 2014. 7. 7., 2022. 10. 4., 2023. 12. 15.>3. 높이 10미터를 초과하는 부분은 인접대지 경계선으로부터 해당 건축물의 각 부분의 높이의 2분의 1 이상 <개정 2014. 7. 7., 2022. 10. 4., 2023. 12. 15.>\n③ 법 제61조제4항에 따라 2층 이하로서 높이가 8미터 이하인 건축물 중 다음 각 호의 어느 하나에 해당하는 건축물에는 법 제61조 및 영 제86조의 높이 제한을 적용하지 않는다. <개정 2022. 10. 4.>1. 대지의 정북방향으로 건축이 금지된 공지가 접한 경우2. 정북방향으로 접하는 대지의 소유자와 합의한 경우3. 담장과 연면적 10제곱미터 이하인 부속 건축물 및 영 제119조제1항제5호에 따라 높이에 산입하지 않는 부분 <개정 2025.05.01.>",
    "sourceUrl": "https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2033237",
    "verification": "SOURCE_CHECKED",
    "note": "삭제된 호는 건너뛰었다"
  }
})
