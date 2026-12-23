import {defineOpenSpaceRule} from '@/open-space/seed/definition'

/** 충주시 건축 조례 제28조. 2026-12-24 법제처 원문(2026-04-30 시행본)과 대조했다. */
export default defineOpenSpaceRule({
  authorityLevel: '조례',
  jurisdiction: '충청북도 충주시',
  itemKey: '제28조',
  sourceTitle: '충주시 건축 조례',
  sourceArticle: '제28조제1항과 제2항',
  officialId: '2126689',
  promulgationNo: '2527',
  effectiveFrom: '2026-04-30',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126689',
  targets: [
    {
      uses: ['의료시설', '운동시설', '위락시설'],
      excludedUses: [],
      minFloorAreaSqm: '5000',
      note: null,
    },
  ],
  areaBase: '용도별바닥면적',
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
  relaxation: null,
  landscapingIncluded: '규정없음',
  notes: [],
  sourceText:
    '제28조(공개공지 등의 확보)\n① 영 제27조의2제1항에 따라 공개공지 또는 공개 공간(이하 “공개공지 등”이라 한다)을 확보하여야 하는 대상 건축물은 의료시설, 운동시설, 위락시설로서 해당 용도로 쓰는 바닥면적의 합계가 5천제곱미터 이상인 건축물(하나의 대지에 두 동 이상의 건축물이 있는 경우에는 이를 같은 건축물로 본다. 이하 이 조에서 같다)을 말한다.\n② 영 제27조의2제2항에 따라 공개공지 등의 면적은 대지면적에 대한 다음 각 호의 비율 이상으로 한다.\n1. 해당용도로 쓰는 바닥면적의 합계가 5천제곱미터 이상 1만제곱미터 미만 : 대지면적의 5퍼센트\n2. 해당용도로 쓰는 바닥면적의 합계가 1만제곱미터 이상 3만제곱미터 미만 : 대지면적의 7퍼센트\n3. 해당용도로 쓰는 바닥면적의 합계가 3만제곱미터 이상 : 대지면적의 10퍼센트',
})
