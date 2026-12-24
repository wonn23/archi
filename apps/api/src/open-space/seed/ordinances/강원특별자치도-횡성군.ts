import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 횡성군 건축 조례 제26조. 2026-12-24 법제처 원문(2024-12-18 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 횡성군',
  itemKey: '제26조',
  sourceTitle: '횡성군 건축 조례',
  sourceArticle: '제26조제1항부터 제4항까지',
  officialId: '2010591',
  promulgationNo: '2807',
  effectiveFrom: '2024-12-18',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2010591',
  targets: [
    {
      uses: [
        '의료시설',
        '노유자시설',
        '위락시설',
        '장례식장',
        '운동시설',
        '관광 휴게시설',
      ],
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
        fromSqm: '30000',
        percent: '10',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '④ 영 제27조의2제4항에 따라 공개공지 또는 공개공간을 설치하는 경우로서 건축물의 용적률 또는 건축물의 높이 제한을 완화하여 적용하는 때에는 다음과 같다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용되는 용적률의 1.2 배\n2. 법 제60조에 따른 높이 제한은 해당 건축물에 적용되는 높이 기준의 1.2 배',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제26조(공개공지의 확보)\n① 영 제27조의2제1항제2호에서 조례가 정하는 건축물이란 다중이 이용하는 시설로서 연면적의 합계가 5천제곱미터 이상인 의료시설·노유자시설·위락시설·장례식장·운동시설·관광휴게시설을 말한다.\n② 영 제27조의2제2항에 따라 건축물이 확보해야 하는 공개공지 등의 면적은 다음과 같다.\n1. 연면적의 합계가 5천제곱미터 이상 1만제곱미터 미만 : 대지면적의 5퍼센트\n2. 연면적의 합계가 1만제곱미터 이상 3만제곱미터 미만 : 대지면적의 7퍼센트\n3. 연면적의 합계가 3만제곱미터 이상 : 대지면적의 10퍼센트\n③ 영 제27조의2제3항에 따라 공개공지 공간에 환경친화적으로 다중의 이용에 편리하게 이용할 수 있는 조경·벤치·시계탑·분수·야외무대(지붕 등 그 밖에 시설물의 설치를 수반하지 아니한 것에 한한다) 등을 설치해야 한다.<개정 2021. 12. 31.>\n④ 영 제27조의2제4항에 따라 공개공지 또는 공개공간을 설치하는 경우로서 건축물의 용적률 또는 건축물의 높이 제한을 완화하여 적용하는 때에는 다음과 같다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용되는 용적률의 1.2 배\n2. 법 제60조에 따른 높이 제한은 해당 건축물에 적용되는 높이 기준의 1.2 배\n⑤ 영 제27조의2제6항에 따라 공개공지 등에는 연간 60일 이내의 범위에서 신고 후 주민들을 위한 문화행사나 판촉활동을 할 수 있다.',
})
