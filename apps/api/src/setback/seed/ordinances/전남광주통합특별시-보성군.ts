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

/** 라목(다중이 이용하는 건축물)과 바목(그 밖의 건축물)을 가른 기준. 어느 쪽으로 판정해도 이 해석에 따른 것이다. */
const PUBLIC_BUILDING_NOTE =
  '조례가 "다중이 이용하는 건축물"의 용도를 적지 않아 건축법 시행령 제2조제17호의 다중이용 건축물 정의를 적용한 해석입니다. 보성군에 확인하세요.'

/** 보성군 건축조례 제33조, 별표 4. 2026-12-25 법제처 원문(2026-08-04 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 보성군',
  sourceTitle: '보성군 건축조례',
  sourceArticle: '제33조, 별표 4',
  officialId: '2157801',
  promulgationNo: '2962',
  effectiveFrom: '2026-08-04',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2157801',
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
        '나. 판매시설, 숙박시설(여관 및 여인숙 제외), 의료시설(장례식장 제외), 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상',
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
          excludedUses: ['일반숙박시설'],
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 나 및 다에 해당하지 않는 건축물\n• 5,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['전시장'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          minFloorAreaSqm: '5000',
          conditions: [floorsFrom(16)],
          distanceM: '3',
          notes: [PUBLIC_BUILDING_NOTE],
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '• 아파트 : 3미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n• 5,000제곱미터 이상',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          minFloorAreaSqm: '5000',
          isFallback: true,
          distanceM: '1',
          notes: [PUBLIC_BUILDING_NOTE],
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물',
      criteriaText: '•한옥 : 1미터 이상',
      rules: [{conditions: [applies('별도대상', '한옥')], distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '• 1미터 이상',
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
        '다. 판매시설,숙박시설(여관 및 여인숙 제외),문화 및 집회시설(전시장 및 동‧ 식물원 제외) 및 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물 제외)로서 다목에 해당하지 않는 건축물\n• 5,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          uses: ['종합병원', '전시장'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
          notes: [PUBLIC_BUILDING_NOTE],
        },
        {
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
          notes: [PUBLIC_BUILDING_NOTE],
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 3터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n• 5,000제곱미터 이상',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          minFloorAreaSqm: '5000',
          isFallback: true,
          distanceM: '1',
          notes: [PUBLIC_BUILDING_NOTE],
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물',
      criteriaText: '•한옥 : 1미터 이상',
      rules: [{conditions: [applies('별도대상', '한옥')], distanceM: '1'}],
    },
  ],
  sourceText:
    '제33조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n[별표 4]\n대지안의 공지기준 (제33조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(여관 및 여인숙 제외), 의료시설(장례식장 제외), 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n라. 다중이 이용하는 건축물로서 나 및 다에 해당하지 않는 건축물\n• 5,000제곱미터 이상\n• 3미터 이상\n마. 공동주택\n• 아파트 : 3미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n바. 그 밖에 건축조례로 정하는 건축물\n• 5,000제곱미터 이상\n• 1미터 이상\n•한옥 : 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 판매시설,숙박시설(여관 및 여인숙 제외),문화 및 집회시설(전시장 및 동‧ 식물원 제외) 및 종교시설\n• 1,000제곱미터 이상\n• 1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물 제외)로서 다목에 해당하지 않는 건축물\n• 5,000제곱미터 이상\n• 1.5미터 이상\n마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 3터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상\n바. 그 밖에 건축조례로 정하는 건축물\n• 5,000제곱미터 이상\n• 1미터 이상\n•한옥 : 1미터 이상\n비고 : 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된\n용도에 적용되는 대지의 공지 기준 범위에서 0.5미터 이상은 띄어야 한다.',
})
