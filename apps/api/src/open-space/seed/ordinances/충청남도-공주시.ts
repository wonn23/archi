import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 공주시 건축 조례 제27조. 2026-12-24 법제처 원문(2026-04-15 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '충청남도 공주시',
  itemKey: '제27조',
  sourceTitle: '공주시 건축 조례',
  sourceArticle: '제27조제1항부터 제3항까지',
  officialId: '2122877',
  promulgationNo: '1957',
  effectiveFrom: '2026-04-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2122877',
  targets: [
    {
      uses: ['의료시설', '운동시설'],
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
  installation: {
    maxPlaces: 2,
    minPlaceAreaSqm: null,
    minWidthM: '5',
    minPilotiHeightM: null,
  },
  relaxation: {
    kind: '원문만',
    metrics: ['용적률', '높이'],
    maxMultiplier: null,
    text: '③ 영 제27조의2제4항에 따라 공개공지를 제공하면 같은 항 각 호의 기준 범위에서 제공비율 이하로 건축기준을 완화하여 적용할 수 있다.',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제27조(공개 공지의 확보)\n① 법 제43조제1항, 영 제27조의2제1항과 제2항에 따라 건축물의 대지(건축물을 포함할 수 있다)에 공개 공지나 공개 공간(이하“공개공지”라 한다)을 설치하여야 하는 건축물의 용도와 공개공지의 면적은 다음 각 호와 같다.\n1. 건축물의 용도: 문화 및 집회시설, 종교시설, 판매시설, 운수시설, 의료시설, 운동시설, 업무시설 및 숙박시설\n2. 공개공지는 다음 각 목에서 정하는 면적일 것\n가. 연면적의 합계가 5천 제곱미터 이상 1만 제곱미터 미만인 건축물 : 대지면적의 5퍼센트\n나. 연면적의 합계가 1만 제곱미터 이상 3만 제곱미터 미만인 건축물 : 대지면적의 7퍼센트다.\n다. 연면적의 합계가 3만 제곱미터 이상인 건축물 : 대지면적의 10퍼센트\n② 영 제27조의2제3항에 따라 공개공지는 다음 각 호의 기준에 맞아야 한다.\n1. 삭제 (2016.11.1.)\n2. 2개소 이내로 설치하되, 최소 폭을 5미터 이상으로 할 것\n3. 조경·휴식시설·조명시설·조형물·야외무대 등 편의시설을 설치할 것\n4. 건축물에 설치하려면 최상층으로서 전망이 좋은 곳에 설치할 것\n③ 영 제27조의2제4항에 따라 공개공지를 제공하면 같은 항 각 호의 기준 범위에서 제공비율 이하로 건축기준을 완화하여 적용할 수 있다.\n④ 영 제27조의2제6항에 따라 공개공지에서 연간 60일 이내의 기간 동안 주민들을 위한 문화행사를 열거나 해당 건축물 이용과 관련한 판촉활동을 할 수 있다.\n⑤ 시장은 공개공지에 대하여 위법사항이 발생하지 않도록 3년마다 확인ㆍ점검하여야 한다.<신설 2022.12.13.>',
})
