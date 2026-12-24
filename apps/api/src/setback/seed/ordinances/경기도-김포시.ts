import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 김포시 건축조례 제31조, 별표 3. 2026-12-25 법제처 원문(2026-11-24 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 김포시',
  sourceTitle: '김포시 건축조례',
  sourceArticle: '제31조, 별표 3',
  officialId: '2189267',
  promulgationNo: '2336',
  effectiveFrom: '2026-11-24',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189267',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설, 의료시설중 종합병원',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '3000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․아파트 : 6미터 이상(상업지역의 경우에는 3미터 이상)\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['아파트'], zones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 그 밖에 연면적이 1,000제곱미터 이상인 모든 건축물',
      criteriaText: '․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'},
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설, 의료시설중 종합병원. 다만, 상업지역에서 건축하는 건축물을 제외한다',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '3000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText:
        '․아파트 : 6미터 이상\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 모든 건축물(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: '․0.5미터 이상',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
      ],
    },
  ],
  sourceText:
    '제31조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다.\n[별표 3] <개정 2017.6.30.>\n대지안의 공지(김포시 건축조례 제31조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n․3미터 이상\n라. 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설, 의료시설중 종합병원\n․3미터 이상\n마. 공동주택\n․아파트 : 6미터 이상(상업지역의 경우에는 3미터 이상)\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상\n바. 그 밖에 연면적이 1,000제곱미터 이상인 모든 건축물\n․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․1.5미터 이상\n라. 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설, 의료시설중 종합병원. 다만, 상업지역에서 건축하는 건축물을 제외한다\n․3미터 이상\n마. 공동주택(상업지역에서 건축하는 건축물을 제외한다)\n․아파트 : 6미터 이상\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상\n바. 그 밖에 모든 건축물(상업지역에서 건축하는 건축물을 제외한다)\n․0.5미터 이상\n비고 : 건축법시행령 별표 2 비고3)에 따라 건축물의 부속용도에 해당하는 건축물에 대해서는 0.5\n미터 이상 띄어야 한다.',
})
