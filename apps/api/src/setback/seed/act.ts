import {defineSetbackRules} from '@/setback/seed/definition'

/** 건축법 제58조(전국 공통). 2026-12-24 법제처 원문(2026-11-12 시행본)과 대조했다. 거리는 조례가 정하므로 비우고 상한만 둔다. */
export default defineSetbackRules({
  authorityLevel: '법률',
  jurisdiction: '전국',
  sourceTitle: '건축법',
  sourceArticle: '제58조',
  officialId: '288701',
  promulgationNo: '21880',
  effectiveFrom: '2026-11-12',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/법령/건축법/제58조',
  items: [
    {
      key: '제58조-건축선',
      boundary: '건축선',
      facilityText: '건축물을 건축하는 경우',
      criteriaText:
        '6미터 이내의 범위에서 대통령령으로 정하는 바에 따라 해당 지방자치단체의 조례로 정하는 거리 이상',
      rules: [{distanceM: null, maxDistanceM: '6'}],
    },
    {
      key: '제58조-인접',
      boundary: '인접대지경계선',
      facilityText: '건축물을 건축하는 경우',
      criteriaText:
        '6미터 이내의 범위에서 대통령령으로 정하는 바에 따라 해당 지방자치단체의 조례로 정하는 거리 이상',
      rules: [{distanceM: null, maxDistanceM: '6'}],
    },
  ],
  sourceText:
    '제58조(대지 안의 공지) 건축물을 건축하는 경우에는 「국토의 계획 및 이용에 관한 법률」에 따른 용도지역ㆍ용도지구, 건축물의 용도 및 규모 등에 따라 건축선 및 인접 대지경계선으로부터 6미터 이내의 범위에서 대통령령으로 정하는 바에 따라 해당 지방자치단체의 조례로 정하는 거리 이상을 띄워야 한다. <개정 2011.5.30>',
})
