import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 거창군 건축 조례 제35조. 2026-12-24 법제처 원문(2025-09-24 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '경상남도 거창군',
  itemKey: '제35조',
  sourceTitle: '거창군 건축 조례',
  sourceArticle: '제35조제1항부터 제4항까지',
  officialId: '2069885',
  promulgationNo: '2980',
  effectiveFrom: '2025-09-24',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2069885',
  targets: [
    {
      uses: ['의료시설', '운동시설', '위락시설', '관광 휴게시설'],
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
        percent: '9',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '원문만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '④ 영 제27조의2제4항에 따라 공개공지등을 설치한 건축물의 건축기준에 대하여는 다음 각 호에서 정하는 바에 따라 용적률과 높이 제한을 완화하여 적용한다.\n1. 제2항제1호에 해당하는 경우: 1.1배 이하\n2. 제2항제2호에 해당하는 경우: 1.15배 이하\n3. 제2항제3호에 해당하는 경우: 1.2배 이하',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제35조(공개공지 등의 확보)\n① 영 제27의2제1항제2호에 따라 공개공지 또는 공개공간(이하 "공개공지등"이라 한다)을 확보하여야 하는 건축물은 연면적의 합계가 5천제곱미터 이상인 의료시설ㆍ운동시설ㆍ위락시설 및 관광휴게시설의 건축물을 말한다.\n② 영 제27조의2제2항에 따라 제1항 및 영 제27조의2제1항제1호에 해당하는 건축물이 해당 대지에 확보하여야 하는 공개공지 등의 면적은 대지면적에 대하여 다음 각 호에서 정하는 비율 이상으로 한다.\n1. 연면적 합계가 5천제곱미터 이상 1만제곱미터 미만: 대지면적의 5퍼센트\n2. 연면적 합계가 1만제곱미터 이상 2만제곱미터 미만: 대지면적의 7퍼센트\n3. 연면적 합계가 2만제곱미터 이상: 대지면적의 9퍼센트\n③ 영 제27조의2제3항에 따라 공개공지등에는 조명·조경·벤치·파고라를 설치  하여야 하며, 필요한 경우에는 공개공지등 안내표지판·분수·조형물 및 미술장식품등을 설치할 수 있다.\n④ 영 제27조의2제4항에 따라 공개공지등을 설치한 건축물의 건축기준에 대하여는 다음 각 호에서 정하는 바에 따라 용적률과 높이 제한을 완화하여 적용한다.\n1. 제2항제1호에 해당하는 경우: 1.1배 이하\n2. 제2항제2호에 해당하는 경우: 1.15배 이하\n3. 제2항제3호에 해당하는 경우: 1.2배 이하\n⑤ 영 제27조의2제6항에 따라 공개공지등에는 연 60일 이내의 기간 동안 주민들을 위한 문화 행사 또는 판촉 활동을 할 수 있다.',
})
