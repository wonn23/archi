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

/** 진도군 건축 조례 제33조, 별표 4. 2026-12-25 법제처 원문(2026-12-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 진도군',
  sourceTitle: '진도군 건축 조례',
  sourceArticle: '제33조, 별표 4',
  officialId: '2201467',
  promulgationNo: '2854',
  effectiveFrom: '2026-12-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2201467',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n•500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동‧식물원은 제외), 종교시설\n•1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이 이용하는 시설 중 의료시설(종합병원에 한함), 장례시설',
      criteriaText: '• 4미터 이상',
      rules: [{uses: ['종합병원', '장례식장'], distanceM: '4'}],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '• 아파트 : 3.5미터 이상\n• 연립주택 : 2.5미터 이상\n• 다세대주택, 기숙사 : 1.5미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3.5'},
        {uses: ['연립주택'], distanceM: '2.5'},
        {uses: ['다세대주택', '기숙사'], distanceM: '1.5'},
      ],
    },
    {
      key: '제1호라목1) 1번째',
      boundary: '건축선',
      facilityText: '1) 동물 및 식물 관련시설\n•500제곱미터 미만',
      criteriaText: '• 1.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '500',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호라목1) 2번째',
      boundary: '건축선',
      facilityText: '1) 동물 및 식물 관련시설\n•500제곱미터 이상',
      criteriaText: '• 2.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '2.5',
        },
      ],
    },
    {
      key: '제1호라목1) 3번째',
      boundary: '건축선',
      facilityText: '1) 동물 및 식물 관련시설\n•1,000제곱미터 이상',
      criteriaText: '• 4.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '4.5',
        },
      ],
    },
    {
      key: '제1호라목1) 4번째',
      boundary: '건축선',
      facilityText: '1) 동물 및 식물 관련시설\n•2,000제곱미터 이상',
      criteriaText: '• 6미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호라목2) 1번째',
      boundary: '건축선',
      facilityText: '2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 미만',
      criteriaText: '• 1미터 이상(출입문이 없는 전체면 또는 처마선은 0.5미터)',
      rules: [
        {
          maxFloorAreaSqm: '5000',
          isFallback: true,
          distanceM: '1',
          notes: ['출입문이 없는 전체면 또는 처마선은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호라목2) 2번째',
      boundary: '건축선',
      facilityText: '2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 이상',
      criteriaText: '• 3미터 이상(한옥의 경우에는 처마선 1미터 이상)',
      rules: [
        {minFloorAreaSqm: '5000', isFallback: true, distanceM: '3'},
        {
          minFloorAreaSqm: '5000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외)',
      criteriaText:
        '• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1.5미터 이상 )',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n•500제곱미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동‧ 식물원은 제외), 종교시설\n•1,000제곱미터 이상',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 시설 중 의료시설(종합병원에 한함), 장례시설',
      criteriaText: '• 4미터 이상',
      rules: [{uses: ['종합병원', '장례식장'], distanceM: '4'}],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 3.5미터 이상\n• 연립주택 : 2.5미터 이상\n• 다세대주택 : 1.5미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3.5'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2.5'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목1) 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•200제곱미터 미만',
      criteriaText:
        '• 1미터 이상(양잠·양봉·곤충을 제외한 축사 및 하수 등 처리시설에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '200',
          conditions: [applies('기타', '축사(양잠·양봉·곤충 제외)')],
          distanceM: '1',
        },
        {
          uses: ['자원순환 관련 시설'],
          maxFloorAreaSqm: '200',
          conditions: [applies('기타', '하수 등 처리시설')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호마목1) 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•200제곱미터 이상',
      criteriaText:
        '• 1.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사 및 하수 등 처리시설에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '200',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '1.5',
        },
        {
          uses: ['자원순환 관련 시설'],
          minFloorAreaSqm: '200',
          conditions: [applies('기타', '하수 등 처리시설')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목1) 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•300제곱미터 이상',
      criteriaText: '• 3미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '300',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목1) 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•500제곱미터 이상',
      criteriaText: '• 4미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '4',
        },
      ],
    },
    {
      key: '제2호마목1) 5번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•1,000제곱미터 이상',
      criteriaText: '• 5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제2호마목1) 6번째',
      boundary: '인접대지경계선',
      facilityText:
        '1) 동물 및 식물 관련시설, 하수 등 처리시설\n•2,000제곱미터 이상',
      criteriaText: '• 6미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사(양잠·양봉·곤충·양어 제외)')],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호마목2) 1번째',
      boundary: '인접대지경계선',
      facilityText: '2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 미만',
      criteriaText:
        '• 0.5미터 이상\n• 1.0미터 이상 : 3층 건축물(필로티 포함)\n• 1.5미터 이상 : 4층 이상 건축물(필로티 포함)',
      rules: [
        {maxFloorAreaSqm: '5000', isFallback: true, distanceM: '0.5'},
        {
          maxFloorAreaSqm: '5000',
          conditions: [floorsFrom(3)],
          isFallback: true,
          distanceM: '1',
        },
        {
          maxFloorAreaSqm: '5000',
          conditions: [floorsFrom(4)],
          isFallback: true,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목2) 2번째',
      boundary: '인접대지경계선',
      facilityText: '2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 이상',
      criteriaText: '• 4.5미터 이상(한옥의 경우에는 처마선 1.5미터 이상)',
      rules: [
        {minFloorAreaSqm: '5000', isFallback: true, distanceM: '4.5'},
        {
          minFloorAreaSqm: '5000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '처마선',
        },
      ],
    },
  ],
  sourceText:
    '제33조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n[별표 4] <개정 2021.12.29.>\n대지안의 공지기준 (제33조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로\n사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n•500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동‧식물원은 제외), 종교시설\n•1,000제곱미터 이상\n• 3미터 이상\n다. 다중이 이용하는 시설 중 의료시설(종합병원에 한함), 장례시설\n• 4미터 이상\n라. 공동주택\n• 아파트 : 3.5미터 이상\n• 연립주택 : 2.5미터 이상\n• 다세대주택, 기숙사 : 1.5미터 이상\n마. 그 밖에 건축물\n1) 동물 및 식물 관련시설\n•500제곱미터 미만\n• 1.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•500제곱미터 이상\n• 2.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•1,000제곱미터 이상\n• 4.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•2,000제곱미터 이상\n• 6미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 미만\n• 1미터 이상(출입문이 없는 전체면 또는 처마선은 0.5미터)\n•5,000제곱미터 이상\n• 3미터 이상(한옥의 경우에는 처마선 1미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로\n사용되는\n바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외)\n• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1.5미터 이상 )\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n•500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동‧ 식물원은 제외), 종교시설\n•1,000제곱미터 이상\n• 2미터 이상\n라. 다중이 이용하는 시설 중 의료시설(종합병원에 한함), 장례시설\n• 4미터 이상\n마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 3.5미터 이상\n• 연립주택 : 2.5미터 이상\n• 다세대주택 : 1.5미터 이상\n바. 그 밖에 건축물\n1) 동물 및 식물 관련시설, 하수 등 처리시설\n•200제곱미터 미만\n• 1미터 이상(양잠·양봉·곤충을 제외한 축사 및 하수 등 처리시설에 한함)\n•200제곱미터 이상\n• 1.5미터 이상(양잠·양봉·곤충·양어를 제외한 축사 및 하수 등 처리시설에 한함)\n•300제곱미터 이상\n• 3미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•500제곱미터 이상\n• 4미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•1,000제곱미터 이상\n• 5미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n•2,000제곱미터 이상\n• 6미터 이상(양잠·양봉·곤충·양어를 제외한 축사에 한함)\n2) 1)에 해당하지 않는 건축물\n•5,000제곱미터 미만\n• 0.5미터 이상\n• 1.0미터 이상 : 3층 건축물(필로티 포함)\n• 1.5미터 이상 : 4층 이상 건축물(필로티 포함)\n•5,000제곱미터 이상\n• 4.5미터 이상(한옥의 경우에는 처마선 1.5미터 이상)\n비고: 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 1/3을 적용(우사 · 양잠 · 양봉 · 곤충 · 양어를 제외한 축사는 제외)한다. 다만, 최소 0.5미터 이상은 띄어야 한다.',
})
