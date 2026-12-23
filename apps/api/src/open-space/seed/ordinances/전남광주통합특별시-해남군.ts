import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 해남군 건축 조례 제27조. 2026-12-24 법제처 원문(2025-07-01 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 해남군',
  itemKey: '제27조',
  sourceTitle: '해남군 건축 조례',
  sourceArticle: '제27조제1항부터 제3항까지',
  officialId: '2049521',
  promulgationNo: '3401',
  effectiveFrom: '2025-07-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2049521',
  targets: [
    {
      uses: ['관광 휴게시설', '의료시설'],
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
        use: '관광 휴게시설',
        percent: '10',
      },
      {
        use: '의료시설',
        percent: '10',
      },
      {
        use: '판매시설',
        percent: '8',
      },
      {
        use: '운수시설',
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
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '③ 영 제27조의2제4항에 따른 건축기준은 다음 각 호와 같다. <개정 2014. 7.31>\n1. 법 제56조에 따른 용적율 : 1.2배 이하 <개정 2014. 7.31>\n2. 법 제60조에 따른 높이제한 : 높이기준의 1.2배 이하 <개정 2014. 7.31>',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제27조(공개공지의 확보)\n① 영 제27조의2제1항 및 제2항에 따라 바닥면적의 합계가 5천제곱미터 이상인 건축물의 공개공지를 확보하여야 하는 면적은 다음 각 호의 어느 하나와 같다. <개정 2014. 7.31>\n1. 문화 및 집회시설 : 10%\n2. 종교시설 : 10%\n3. 판매시설 : 8%\n4. 운수시설 : 8%\n5. 업무시설 : 8%\n6. 숙박시설 : 8%\n7. 관광휴게시설 : 10%\n8. 의료시설 : 10%\n② 영 제27조의2제3항에 따라 공개공지에는 다음 각 호에서 정하는 시설을 하여야 한다. <개정 2014. 7.31>\n1. 공개공지의 면적은 40퍼센트 이상을 제20조의 기준에 의한 식수 등 조경에 필요한 조치를 하여야 한다. 다만, 피로티 구조의 경우에는 그러하지 아니한다.\n2. 조도 50록스 이상의 조명을 할 것\n3. 벤치\n4. 식수대\n5. 조형물등 미술장식품\n③ 영 제27조의2제4항에 따른 건축기준은 다음 각 호와 같다. <개정 2014. 7.31>\n1. 법 제56조에 따른 용적율 : 1.2배 이하 <개정 2014. 7.31>\n2. 법 제60조에 따른 높이제한 : 높이기준의 1.2배 이하 <개정 2014. 7.31>\n④ 영 제27조의2 제6항에 따라 공개공지 등에는 연간 60일 이내의 기간동안 주민을 위한 문화행사를 열거나 판촉활동을 할 수 있다. 다만 울타리를 설치하는 등 공중이 해당 공개공지 등을 이용하는데 지장을 주는 행위를 해서는 아니된다. <개정 2014. 7.31>',
})
