import {byIndustrialZone, defineSetbackRules} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 강릉시 건축 조례 제36조, 별표 4. 2026-12-24 법제처 원문(2025-10-22 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 강릉시',
  sourceTitle: '강릉시 건축 조례',
  sourceArticle: '제36조, 별표 4',
  officialId: '2071113',
  promulgationNo: '1897',
  effectiveFrom: '2025-10-22',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2071113',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '창고시설'],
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
        '나. 판매시설, 숙박시설(일반숙박시설 제외), 의료시설(장례식장 제외), 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '숙박시설',
            '의료시설',
            '운동시설',
            '관광 휴게시설',
          ],
          excludedUses: ['일반숙박시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 위락시설, 운수시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['위락시설', '운수시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          uses: [],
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로 판매시설, 숙박시설(일반숙박시설 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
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
      facilityText: '라. 위락시설, 운수시설\n• 500제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['위락시설', '운수시설'],
          minFloorAreaSqm: '500',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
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
        '바. 그 밖의 모든 건축물(단, 법 제59조 맞벽건축 적용 건축물 제외)',
      criteriaText: '• 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제36조(대지 안의 공지) 법 제58조에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다. 다만, 지구단위계획 구역에서 대지안의 공지 기준을 별도로 규정하고 있으면 지구단위계획 지침을 적용한다.(단, 「주택법」 제15조에 따른 사업계획승인 대상인 공동주택은 제외)\n■ 강릉시 건축 조례 [별표 4]\n대지안의 공지기준 (제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설 제외), 의료시설(장례식장 제외), 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n라. 위락시설, 운수시설\n• 1,000제곱미터 이상\n• 3미터 이상\n마. 공동주택\n• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로 판매시설, 숙박시설(일반숙박시설 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\n• 1,000제곱미터 이상\n• 1.5미터 이상\n라. 위락시설, 운수시설\n• 500제곱미터 이상\n• 1.5미터 이상\n마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n바. 그 밖의 모든 건축물(단, 법 제59조 맞벽건축 적용 건축물 제외)\n• 0.5미터 이상\n비고\n건축법 시행령 별표2 단서에 따른 부속용도에 해당하는 건축물은 연면적 50제곱미터 미만의 화장실, 경비실로 한정하고 건축선으로부터 1미터 이상 이격한다.',
})
