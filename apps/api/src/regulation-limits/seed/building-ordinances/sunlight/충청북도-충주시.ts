import {defineSunlightRule} from '@/regulation-limits/seed/building-ordinances/sunlight-rule'

/** collect-sunlight-rules가 법제처 현행 건축조례 원문에서 읽었다. 고칠 때는 원문과 대조한다. */
export default defineSunlightRule({
  "status": "UNRESOLVED",
  "unresolved": {
    "jurisdiction": "충청북도 충주시",
    "reason": "호에 ':'·'부분은'·'건축물은'이 없다: 높이 20미터 이상의 공동주택은 건축물 각 부분 높이의 1배. 다만, 정북방향에 건축하고자 하는 높이 이상의 기존 공동주택이 있는 경우(택지개발지구 내 지구단위계획으로 층수가 결정된 공동주택부지와 분양승인이 완료된 공동주택부지 포함)에는 0.6배",
    "ordinanceTitle": "충주시 건축 조례",
    "officialId": "2126689",
    "article": "제34조"
  }
})
