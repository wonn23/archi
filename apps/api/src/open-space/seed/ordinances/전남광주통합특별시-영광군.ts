import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 영광군 건축 조례 제30조. 2026-12-24 법제처 원문(2026-08-10 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 영광군',
  itemKey: '제30조',
  sourceTitle: '영광군 건축 조례',
  sourceArticle: '제30조제1항부터 제3항까지',
  officialId: '2160161',
  promulgationNo: '3116',
  effectiveFrom: '2026-08-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2160161',
  targets: [
    {
      uses: ['위락시설', '종합병원'],
      excludedUses: [],
      minFloorAreaSqm: '5000',
      note: null,
    },
    {
      uses: [],
      excludedUses: ['공동주택'],
      minFloorAreaSqm: '5000',
      note: null,
      condition: {
        label: '16층 이상인 건축물',
        minFloors: 16,
      },
    },
  ],
  areaBase: '용도별바닥면적',
  ratio: {
    kind: '단일',
    percent: '10',
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률'],
    maxMultiplier: '1.2',
    text: '③ 영 제27조의2제4항에 따라 법 제56조에 의한 용적률은 해당 지역에 적용되는 용적율의 1.2배 이하로 완화한다.',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제30조(공개 공지 등의 확보)\n① 법 제43조제1항 및 영 제27조의2제1항, 제2항에 따라 해당 용도로 쓰는 바닥면적의 합계가 5천 제곱미터 이상으로서 공개공지 10퍼센트를 확보하여야 하는 건축물은 다음 각 호와 같다.\n1. 문화 및 집회시설, 종교시설, 판매시설(「농수산물 유통 및 가격안정에 관한 법률」에 따른 농수산물유통시설은 제외한다), 운수시설(여객용 시설만 해당한다), 업무시설 및 숙박시설\n2. 위락시설\n3. 16층 이상 건축물(공동주택은 제외한다)\n4. 의료시설 중 종합병원\n② 영 제27조의2제3항에 따라 공개공지에는 다음 각 호에서 정하는 시설을 설치하여야 한다.\n1. 공개공지는 일반다중이 도로에서 접근 및 이용에 편리한 장소에 가로환경과 조화를 이루는 소공원 형태로 설치하여야 한다.\n2. 조도 50룩스 이상의 조명을 할 것\n3. 벤치, 파고라, 분수, 전시시설 등 공중이 사용할 수 있는 시설\n4. 조형물 등 미술장식품\n③ 영 제27조의2제4항에 따라 법 제56조에 의한 용적률은 해당 지역에 적용되는 용적율의 1.2배 이하로 완화한다.\n④ 공개공지 등에는 연간 60일 이내의 기간 동안 주민들을 위한 문화행사를 열거나 판촉활동을 할 수 있다. 다만, 울타리를 설치하는 등 공중이 해당 공개공지 등을 이용하는데 지장을 주는 행위를 해서는 아니 된다.',
})
