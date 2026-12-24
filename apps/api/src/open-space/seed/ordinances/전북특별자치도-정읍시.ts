import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 정읍시 건축 조례 제34조. 2026-12-24 법제처 원문(2026-07-10 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 정읍시',
  itemKey: '제34조',
  sourceTitle: '정읍시 건축 조례',
  sourceArticle: '제34조제1항부터 제3항까지',
  officialId: '2148201',
  promulgationNo: '2352',
  effectiveFrom: '2026-07-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2148201',
  targets: [],
  areaBase: '용도별바닥면적',
  ratio: {
    kind: '용도별',
    items: [
      {
        use: '판매시설',
        percent: '8',
      },
      {
        use: '숙박시설',
        percent: '8',
      },
      {
        use: '문화 및 집회시설',
        percent: '8',
      },
      {
        use: '운수시설',
        percent: '8',
      },
      {
        use: '업무시설',
        percent: '6',
      },
      {
        use: '종교시설',
        percent: '6',
      },
    ],
  },
  installation: null,
  relaxation: {
    kind: '상한만',
    metrics: ['용적률', '높이'],
    maxMultiplier: '1.2',
    text: '③ 영 제27조의2제4항에 따라 용적률 등 완화하여 적용할 수 있는 건축기준은 다음 각 호와 같다.\n1. 법 제56조에 따라 해당 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 도로폭에 의한 높이제한은 해당 건축물에 적용되는 높이기준의 1.2배 이하',
  },
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제34조(공개 공지 등의 확보)\n① 영 제27조의2제2항에 따라 공개공지 또는 공개공간(이하 “공개공지등”이라 한다)을 확보하여야 하는 면적은 다음 각 호와 같다.\n1. 판매시설 : 8퍼센트 이상\n2. 업무시설 : 6퍼센트 이상\n3. 숙박시설 : 8퍼센트 이상\n4. 문화 및 집회시설 : 8퍼센트 이상\n5. 종교시설 : 6퍼센트 이상\n6. 운수시설 : 8퍼센트 이상\n② 영 제27조의2제3항에 따라 건축주는 다음 각 호에서 정하는 기준에 적합하게 공개공지등을 설치하여야 하며, 사용승인 신청 시 관리대장을 제출하여야 하고, 시장은 위법이 발생하지 않도록 연 1회 이상 확인ㆍ관리하여야 한다.\n1. 공개공지는 다중이 도로에서 접근 및 이용이 편리한 장소에 가로환경과 조화를 이루는 소공원 형태로 설치하여야 한다.\n2. 벤치, 파고라, 조명시설(조도 10룩스 이상) 등 다중의 이용에 편리한 시설을 한다.\n③ 영 제27조의2제4항에 따라 용적률 등 완화하여 적용할 수 있는 건축기준은 다음 각 호와 같다.\n1. 법 제56조에 따라 해당 지역에 적용되는 용적률의 1.2배 이하\n2. 법 제60조에 따른 도로폭에 의한 높이제한은 해당 건축물에 적용되는 높이기준의 1.2배 이하\n④ 영 제27조의2제6항에 따라 공개공지등에는 연간 60일의 범위에서 시장에게 신고한 후 주민들을 위한 문화행사를 열거나 판촉활동을 할 수 있다.',
})
