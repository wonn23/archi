import {
  applies,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 대구광역시 군위군 건축 조례 제29조, 별표 2. 2026-12-25 법제처 원문(2026-03-30 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '대구광역시 군위군',
  sourceTitle: '대구광역시 군위군 건축 조례',
  sourceArticle: '제29조, 별표 2',
  officialId: '2117707',
  promulgationNo: '2349',
  effectiveFrom: '2026-03-30',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2117707',
  items: [
    {
      key: '제1호가목 1번째',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 공장(전용 공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한 법 률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호가목 2번째',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 공장(전용 공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한 법 률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목 1번째',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 창고(전용공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한법 률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호나목 2번째',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 창고(전용공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한법 률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 당해용도로 사용되는 바닥면적의 합계가 1,000\n제곱미터 이상인 판매시설. 숙박시설(여관 및 인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n전지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 당해 용도로 사용하는 바닥면적의 합계가 500 제곱미터 이상인 위락시설, 의료시설, 업무시 설, 숙박시설 중 여관 및 여인숙\n전지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['위락시설', '의료시설', '업무시설'],
          minFloorAreaSqm: '500',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n아파트',
      criteriaText: '3미터 이상',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n연립주택',
      criteriaText: '2미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n다세대주택',
      criteriaText: '1미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제 외한다)',
      criteriaText: '1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제 곱미터 이상인 공장(전용공업지역 및 일반공업지 역 또는 「산업입지 및 개발에관한 법률」에 따 른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호나목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제 곱미터 이상인 공장(전용공업지역 및 일반공업지 역 또는 「산업입지 및 개발에관한 법률」에 따 른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000 제곱미터 이상인 판매시설, 숙박시설(여관 및 여 인숙을 제외한다), 문화 및 집회시설(전시장 및 동.식물원을 제외한다) 및 종교시설\n상업지역 외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 당해용도로 사용하는 바닥면적의 합계가 500제 곱미터 이상인 위락시설. 의료시설. 업무시설. 숙박시설 중 여관 및 여인숙\n상업지역 외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['위락시설', '의료시설', '업무시설'],
          minFloorAreaSqm: '500',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '500',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에서 건축하는 공동주택을 제 외한다)\n아파트',
      criteriaText: '3미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에서 건축하는 공동주택을 제 외한다)\n연립주택',
      criteriaText: '1.5미터 이상',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에서 건축하는 공동주택을 제 외한다)\n다세대주택',
      criteriaText: '1미터 이상',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
  ],
  sourceText:
    '제29조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다.\n[별표 2]\n대지안의 공지 기준\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n구 분\n건축물의 각 부분으로부터 띄어야 할 거리\n가. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 공장(전용 공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한 법 률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n1.5미터 이상\n준 공업지역\n외의 지역\n3미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500 제곱미터 이상인 창고(전용공업지역 및 일반 공업지역 또는『산업입지 및 개발에 관한법 률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역\n1.5미터 이상\n준 공업지역\n외의 지역\n3미터 이상\n다. 당해용도로 사용되는 바닥면적의 합계가 1,000\n제곱미터 이상인 판매시설. 숙박시설(여관 및 인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n전지역\n3미터 이상\n라. 당해 용도로 사용하는 바닥면적의 합계가 500 제곱미터 이상인 위락시설, 의료시설, 업무시 설, 숙박시설 중 여관 및 여인숙\n전지역\n3미터 이상\n마. 공동주택\n아파트\n3미터 이상\n연립주택\n2미터 이상\n다세대주택\n1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n구 분\n건축물의 각 부분으로부터 띄어야 할 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제 외한다)\n1미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제 곱미터 이상인 공장(전용공업지역 및 일반공업지 역 또는 「산업입지 및 개발에관한 법률」에 따 른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n1.5미터 이상\n준 공업지역\n외의 지역\n1.5미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000 제곱미터 이상인 판매시설, 숙박시설(여관 및 여 인숙을 제외한다), 문화 및 집회시설(전시장 및 동.식물원을 제외한다) 및 종교시설\n상업지역 외의 지역\n1.5미터 이상\n라. 당해용도로 사용하는 바닥면적의 합계가 500제 곱미터 이상인 위락시설. 의료시설. 업무시설. 숙박시설 중 여관 및 여인숙\n상업지역 외의 지역\n1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제 외한다)\n아파트\n3미터 이상\n연립주택\n1.5미터 이상\n다세대주택\n1미터 이상',
})
