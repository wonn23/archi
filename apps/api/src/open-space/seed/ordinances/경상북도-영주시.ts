import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 영주시 건축 조례 제34조. 2026-12-24 법제처 원문(2026-08-10 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '경상북도 영주시',
  itemKey: '제34조',
  sourceTitle: '영주시 건축 조례',
  sourceArticle: '제34조제1항부터 제4항까지',
  officialId: '2159003',
  promulgationNo: '1732',
  effectiveFrom: '2026-08-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159003',
  targets: [
    {
      uses: ['관광 휴게시설'],
      excludedUses: [],
      minFloorAreaSqm: '5000',
      note: null,
    },
  ],
  areaBase: '연면적합계',
  ratio: {
    kind: '면적구간',
    bands: [
      {
        fromSqm: '5000',
        percent: '5',
      },
      {
        fromSqm: '10000',
        percent: '7',
      },
      {
        fromSqm: '20000',
        percent: '10',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '④ 영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 완화 적용할 수 있다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하',
  },
  landscapingIncluded: '규정없음',
  notes: ['공개공지 면적의 40% 이상은 식재 등 조경을 함(필로티 구조는 제외)'],
  sourceText:
    '제34조(공개공지등의 확보)\n① 영 제27조의2제1항제2호에 따라 “다중이 이용하는 시설로서 건축조례로 정하는 건축물”이란 연면적 5천제곱미터 이상인 관광휴게시설을 말한다.\n② 영 제27조의2제1항 및 제2항에 따라 연면적의 합계가 5천제곱미터 이상인 건축물의 공개공지등을 확보하여야 하는 면적은 다음 각 호의 어느 하나와 같다.\n1. 연면적 합계가 5천제곱미터 이상 1만제곱미터 미만: 대지면적의 5퍼센트\n2. 연면적 합계가 1만제곱미터 이상 2만제곱미터 미만: 대지면적의 7퍼센트\n3. 연면적 합계가 2만제곱미터 이상: 대지면적의 10퍼센트\n③ 영 제27조의2제3항에 따라 공개공지등에는 다음 각 호에서 정하는 시설을 설치해야 한다.\n1. 면적의 40퍼센트 이상을 제32조의 기준에 의한 식재를 할 것. 다만, 필로티 구조의 경우에는 그러하지 아니하다.\n2. 조도 50럭스이상의 조명시설을 할 것\n3. 벤치\n4. 식수대\n5. 조형물 등 미술장식품\n④ 영 제27조의2제4항에 따라 용적률 등 건축기준은 다음 각 호에서 정하는 바에 따라 완화 적용할 수 있다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 해당 건축물에 적용되는 높이 기준의 1.2배 이하\n⑤ 공개공지등에는 연간 60일 이내의 기간 동안 주민들을 위한 문화행사를 열거나 판촉활동을 할 수 있다. 다만, 울타리를 설치하는 등 공중이 이용하는데 지장을 주는 행위를 하여서는 아니된다.',
})
