import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 장성군 건축 조례 제41조. 2026-12-24 법제처 원문(2026-10-23 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 장성군',
  itemKey: '제41조',
  sourceTitle: '장성군 건축 조례',
  sourceArticle: '제41조제1항부터 제3항까지',
  officialId: '2179557',
  promulgationNo: '2851',
  effectiveFrom: '2026-10-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2179557',
  targets: [
    {
      uses: ['의료시설', '노유자시설'],
      excludedUses: [],
      minFloorAreaSqm: '5000',
      note: null,
    },
  ],
  areaBase: '용도별바닥면적',
  ratio: {
    kind: '용도별',
    items: [
      {
        use: '문화 및 집회시설',
        percent: '10',
      },
      {
        use: '종교시설',
        percent: '10',
      },
      {
        use: '판매시설',
        percent: '5',
      },
      {
        use: '운수시설',
        percent: '5',
      },
      {
        use: '의료시설',
        percent: '8',
      },
      {
        use: '노유자시설',
        percent: '8',
      },
      {
        use: '업무시설',
        percent: '8',
      },
      {
        use: '숙박시설',
        percent: '8',
      },
    ],
  },
  installation: {
    maxPlaces: 2,
    minPlaceAreaSqm: '30',
    minWidthM: '5',
    minPilotiHeightM: '6',
  },
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '③ 영 제27조의2제4항에 따른 용적률 및 건축물의 높이 등 건축기준은 다음 각 호에서 정하는 범위 안에서 완화 적용할 수 있다.\n1. 법 제56조에 따른 용적률은 당해 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 당해 건축물에 적용되는 높이기준의 1.2배 이하',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제41조(공개공지 등의 확보)\n① 영 제27조의2제1항 및 제2항에 따라 바닥면적의 합계가 5천제곱미터 이상인 건축물이 공개 공지 또는 공개 공간(이하 “공개공지 등”이라 한다)으로 확보해야 하는 면적은 다음 각 호와 같다. <개정 2024.9.27.>\n1. 문화ㆍ집회시설 및 종교시설: 대지면적의 10퍼센트 <개정 2024.9.27.>\n2. 판매시설(「농수산물유통 및 가격안정에 관한 법률」제2조에 따른 농수산물유통시설을 제외한다), 운수시설 : 대지면적의 5퍼센트 이상\n3. 의료시설, 노유자시설, 업무시설 및 숙박시설 : 대지면적의 8퍼센트 이상\n② 영 제27조의2제3항에 따른 공개공지 등에는 다음 각 호와 같은 시설을 하여야 한다.\n1. 설치위치는 일반이 도로에서 접근이 용이하고 이용하기가 편리한 장소에 소공원(쌈지공원) 형태로 2개소 이내로 설치하되, 1개소의 최소너비는 5미터 이상, 최소면적은 30제곱미터 이상\n2. 공개공지 등에는 조경ㆍ벤치ㆍ파고라ㆍ분수ㆍ야외무대ㆍ소규모 화장실 등의 편의시설\n3. 조도 50룩스 이상의 조명시설\n4. 피로티 구조로 할 경우에는 높이가 6미터 이상\n5. 조형물 미술장식품\n③ 영 제27조의2제4항에 따른 용적률 및 건축물의 높이 등 건축기준은 다음 각 호에서 정하는 범위 안에서 완화 적용할 수 있다.\n1. 법 제56조에 따른 용적률은 당해 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 당해 건축물에 적용되는 높이기준의 1.2배 이하\n④ 영 제27조의2 제6항에 따라 공개공지 등에서 주민들을 위한 문화행사를 열거나 판촉활동을 할 수 있는 기간은 연간 60일 이내로 한다. 다만, 울타리를 설치하는 등 공중이 해당 공개공지 등을 이용하는데 지장을 주는 행위를 해서는 아니 된다.',
})
