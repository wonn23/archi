import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 거창군 건축 조례 제38조, 별표 3. 2026-12-25 법제처 원문(2025-09-24 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 거창군',
  sourceTitle: '거창군 건축 조례',
  sourceArticle: '제38조, 별표 3',
  officialId: '2069885',
  promulgationNo: '2980',
  effectiveFrom: '2025-09-24',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2069885',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.)',
      criteriaText:
        '준공업지역: 1.5미터 이상\n준공업지역 외의 지역: 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '준공업지역: 1.5미터 이상\n준공업지역 외의 지역: 3미터 이상',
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
      criteriaText: '3미터 이상',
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
        '라.「건축법 시행령」제5조의5제1항제4호에서 정하는 다중이용 건축물로서 - 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 중 종합병원 또는 숙박시설 중 관광숙박시설의 용도에 쓰이는 바닥면적의 합계가 5천제곱미터 이상인 건축물\n- 16층 이상인 건축물',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '운수시설',
            '종합병원',
            '관광숙박시설',
          ],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동\n주택을 제외한다)',
      criteriaText:
        '아파트: 4미터이상\n연립주택: 3미터 이상\n다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택을 제외한다)',
      criteriaText: '2미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '준공업지역: 2미터 이상\n준공업지역 외의 지역\n: 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매 시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라.「건축법 시행령」제5조의5제1항제4호에서 정하는 다중이용 건축물(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는\n공동주택을 제외한다)',
      criteriaText:
        '아파트: 4미터 이상\n연립주택: 2미터 이상\n다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
  ],
  sourceText:
    '제38조(대지안의·공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄워야 하는 거리는 별표 3과 같다.(조전부개정 2020.5.6)\n[별표 3] 대지안의 공지기준(제38조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.)\n준공업지역: 1.5미터 이상\n준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n준공업지역: 1.5미터 이상\n준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n3미터 이상\n라.「건축법 시행령」제5조의5제1항제4호에서 정하는 다중이용 건축물로서 - 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 중 종합병원 또는 숙박시설 중 관광숙박시설의 용도에 쓰이는 바닥면적의 합계가 5천제곱미터 이상인 건축물\n- 16층 이상인 건축물\n3미터 이상\n마. 공동주택(상업지역에서 건축하는 공동\n주택을 제외한다)\n아파트: 4미터이상\n연립주택: 3미터 이상\n다세대주택: 2미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물 (공동주택을 제외한다)\n2미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역: 2미터 이상\n준공업지역 외의 지역\n: 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매 시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n3미터 이상\n라.「건축법 시행령」제5조의5제1항제4호에서 정하는 다중이용 건축물(상업지역에서 건축하는 건축물을 제외한다)\n3미터 이상\n마. 공동주택(상업지역에서 건축하는\n공동주택을 제외한다)\n아파트: 4미터 이상\n연립주택: 2미터 이상\n다세대주택: 2미터 이상\n비고: 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용 되는 대지의 공지 기준 범위에서 “조례로 띄어야 하는 거리는” 0.5미터 이상으로 한다.',
})
