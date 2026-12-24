import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 파주시 건축 조례 제28조, 별표 3. 2026-12-25 법제처 원문(2025-03-20 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 파주시',
  sourceTitle: '파주시 건축 조례',
  sourceArticle: '제28조, 별표 3',
  officialId: '2022817',
  promulgationNo: '2205',
  effectiveFrom: '2025-03-20',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2022817',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다.',
      criteriaText:
        '․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상\n(단, 부속건축물은 1.5미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: ['부속건축물은 1.5m 이상 띄웁니다.'],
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다.',
      criteriaText:
        '․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설',
      criteriaText: '․3미터 이상',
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
        '라. 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설, 운수시설, 의료시설 중 종합병원',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '숙박시설',
            '문화 및 집회시설',
            '종교시설',
            '운수시설',
            '종합병원',
          ],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 16층 이상 건축물',
      criteriaText: '․3미터 이상',
      rules: [{conditions: [floorsFrom(16)], distanceM: '3'}],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 공동주택',
      criteriaText:
        '․아파트: 4미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상(단, 3세대 이하로\n구성된 다세대주택은 1미터 이상)',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '3'},
        {
          uses: ['다세대주택'],
          conditions: [excludes('기타', '3세대 이하')],
          distanceM: '2',
        },
        {
          uses: ['다세대주택'],
          conditions: [applies('기타', '3세대 이하')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 너비 6미터이상 도로에 접하여 건축하는 모든 건축물',
      criteriaText: '․1미터 이상',
      rules: [
        {
          conditions: [applies('도로접면', '너비 6m 이상 도로')],
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText:
        '가. 전용주거지역에 건축하는 건축물. 다만, 공동주택은 제외 한다.',
      criteriaText: '․1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다.',
      criteriaText:
        '․준공업지역: 1미터 이상\n․준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 다음 세목의 시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.\n(1) 판매시설\n(2) 숙박시설(여관, 여인숙은 제외한다)\n(3) 문화 및 집회시설(전시장 및 동․식물원을 제외한다)\n(4) 종교시설',
      criteriaText: '․1.5미터 이상',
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
        '라. 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 다음 세목의 시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.\n(1) 판매시설\n(2) 숙박시설\n(3) 문화 및 집회시설(전시장 및 동․식물원을 제외한다)\n(4) 종교시설\n(5) 운수시설\n(6) 의료시설 중 종합병원.',
      criteriaText: '․1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '종교시설', '운수시설', '종합병원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 16층 이상 건축물. 다만, 상업지역에서 건축하는 건축물은 제외한다.',
      criteriaText: '․1.5미터 이상',
      rules: [
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택. 다만, 상업지역에서 건축하는 공동주택은 제외한다.',
      criteriaText:
        '․아파트: 4미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상(단, 3세대 이하\n로 구성된 다세대주택은 1미터 이상)',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '3세대 이하')],
          distanceM: '2',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '3세대 이하')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖의 모든 건축물',
      criteriaText: '․0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제28조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선( 법 제46조에 따른 건축선을 말한다) 및 인접대지경계선(대지와 대지 사이에 공원·철도·하천·광장·공공공지·녹지·유수지·자동차전용도로·유원지 및 그 밖에 건축이 금지된 공지가 있는 경우에는 그 반대편 대지의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다. <개정 2009. 6. 30.>\n〔별표 3〕<개정 2024. 4. 2.>\n대지안의 공지 기준(제28조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건 축 기 준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다.\n․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상\n(단, 부속건축물은 1.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다.\n․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설\n․3미터 이상\n라. 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설, 운수시설, 의료시설 중 종합병원\n․3미터 이상\n마. 16층 이상 건축물\n․3미터 이상\n바. 공동주택\n․아파트: 4미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상(단, 3세대 이하로\n구성된 다세대주택은 1미터 이상)\n사. 그 밖에 너비 6미터이상 도로에 접하여 건축하는 모든 건축물\n․1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건 축 기 준\n가. 전용주거지역에 건축하는 건축물. 다만, 공동주택은 제외 한다.\n․1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장. 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다.\n․준공업지역: 1미터 이상\n․준공업지역 외의 지역: 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 다음 세목의 시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.\n(1) 판매시설\n(2) 숙박시설(여관, 여인숙은 제외한다)\n(3) 문화 및 집회시설(전시장 및 동․식물원을 제외한다)\n(4) 종교시설\n․1.5미터 이상\n라. 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 다음 세목의 시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.\n(1) 판매시설\n(2) 숙박시설\n(3) 문화 및 집회시설(전시장 및 동․식물원을 제외한다)\n(4) 종교시설\n(5) 운수시설\n(6) 의료시설 중 종합병원.\n․1.5미터 이상\n마. 16층 이상 건축물. 다만, 상업지역에서 건축하는 건축물은 제외한다.\n․1.5미터 이상\n바. 공동주택. 다만, 상업지역에서 건축하는 공동주택은 제외한다.\n․아파트: 4미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상(단, 3세대 이하\n로 구성된 다세대주택은 1미터 이상)\n사. 그 밖의 모든 건축물\n․0.5미터 이상',
})
