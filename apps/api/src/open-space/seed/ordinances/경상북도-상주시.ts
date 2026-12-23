import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 상주시 건축조례 제25조. 2026-12-24 법제처 원문(2025-12-31 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '경상북도 상주시',
  itemKey: '제25조',
  sourceTitle: '상주시 건축조례',
  sourceArticle: '제25조제1항부터 제4항까지',
  officialId: '2103425',
  promulgationNo: '1762',
  effectiveFrom: '2025-12-31',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2103425',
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
    kind: '용도별',
    items: [
      {
        use: '문화 및 집회시설',
        percent: '8',
      },
      {
        use: '판매시설',
        percent: '10',
      },
      {
        use: '업무시설',
        percent: '10',
      },
      {
        use: '숙박시설',
        percent: '10',
      },
      {
        use: '운수시설',
        percent: '5',
      },
      {
        use: '관광 휴게시설',
        percent: '5',
      },
      {
        use: '종교시설',
        percent: '5',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '④ 영 제27조의2제4항에 따른 용적률 등 건축기준은 다음 각 호에서 정하는 바와 같다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용하는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 해당 건축물에 적용하는 높이 기준의 1.2배 이하',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제25조(공개 공지의 확보)\n① 영 제27조의2 제1항제2호에 따른 다중이용시설의 건축물은 연면적의 합계가 5천 제곱미터 이상인 관광휴게시설을 말한다.\n② 영 제27조의2 제2항에 따라 연면적의 합계가 5천 제곱미터 이상인 건축물의 공개 공지를 확보하여야 할 면적은 다음 각 호의 어느 하나와 같다.<개정 2015.10.2., 2020.12.30.>\n1. 문화 및 집회시설: 8퍼센트\n2. 판매시설: 10퍼센트\n3. 업무시설: 10퍼센트\n4. 숙박시설: 10퍼센트\n5. 운수시설: 5퍼센트\n6. 관광휴게시설: 5퍼센트\n7. 종교시설: 5퍼센트\n③ 영 제27조의2 제3항에 따른 공개 공지에는 다음 각 호에서 정하는 시설을 설치하여야 한다.<개정 2015.10.2.>\n1. 조경시설(조경시설을 설치할 경우 제23조 및 제24조의 기준에 따라 식재할 것)\n2. 조도 50룩스 이상의 조명시설을 할 것\n3. 벤치\n4. 식수대\n5. 조형물 등 미술장식품\n④ 영 제27조의2제4항에 따른 용적률 등 건축기준은 다음 각 호에서 정하는 바와 같다.\n1. 법 제56조에 따른 용적률은 해당 지역에 적용하는 용적률의 1.2배 이하\n2. 법 제60조에 따른 높이제한은 해당 건축물에 적용하는 높이 기준의 1.2배 이하\n⑤ 제2항에 따라 확보된 공개공지에는 연간 60일 이내의 기간  동안 주민들을 위한 문화행사 등의 이벤트를 열거나 판촉 할동을 할 수 있다.',
})
