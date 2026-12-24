import {
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 서울특별시 건축 조례 제30조, 별표 4. 2026-12-24 법제처 원문(2026-11-12 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '서울특별시',
  sourceTitle: '서울특별시 건축 조례',
  sourceArticle: '제30조, 별표 4',
  officialId: '2171799',
  promulgationNo: '10170',
  effectiveFrom: '2026-11-12',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2171799',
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
        '나. 판매시설, 숙박시설(일반숙박시설 제외), 의료시설, 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상',
      criteriaText:
        '• 3미터 이상\n※ 2007년 5월 29일 이후 건축된 건축물의 의료시설로의 용도변경은 지방 건축위원회 심의를 거쳐 적용하지 않을 수 있다',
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
      ],
    },
    {
      key: '제1호다목이상',
      boundary: '건축선',
      facilityText:
        '다. 문화 및 집회시설 (전시장 및 동‧식물원 제외), 종교시설, 장례식장\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설', '장례식장'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목미만',
      boundary: '건축선',
      facilityText:
        '다. 문화 및 집회시설 (전시장 및 동‧식물원 제외), 종교시설, 장례식장\n• 1,000제곱미터 미만',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설', '장례식장'],
          excludedUses: ['전시장', '동식물원'],
          maxFloorAreaSqm: '1000',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 운수시설, 자동차관련시설(주차장, 운전학원 및 정비학원 제외), 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['운수시설', '위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
        ...byIndustrialZone(
          {
            uses: ['자동차 관련 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '• 아파트 : 3미터 이상\n단,도시형생활주택(아파트형)은 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          notes: ['도시형생활주택(아파트형)이면 건축선에서 2m 이상 띄웁니다.'],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          distanceM: '2',
        },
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
        '나. 공장, 자동차관련시설(운전학원 및 정비학원 제외), 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
        ...byIndustrialZone(
          {
            uses: ['자동차 관련 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [excludes('기타', '운전학원 또는 정비학원')],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호다목이상',
      boundary: '인접대지경계선',
      facilityText:
        '다. 판매시설, 숙박시설(일반숙박시설 제외), 문화 및 집회시설(전시장 및 동ㆍ 식물원 제외) 및 종교시설, 장례식장\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '숙박시설',
            '문화 및 집회시설',
            '종교시설',
            '장례식장',
          ],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목미만',
      boundary: '인접대지경계선',
      facilityText:
        '다. 판매시설, 숙박시설(일반숙박시설 제외), 문화 및 집회시설(전시장 및 동ㆍ 식물원 제외) 및 종교시설, 장례식장\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 미만',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '숙박시설',
            '문화 및 집회시설',
            '종교시설',
            '장례식장',
          ],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          maxFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 공동주택 다만, 상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다.',
      criteriaText:
        '• 아파트 : 3미터 이상\n단, 도시형생활주택(아파트형)은 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          notes: [
            '도시형생활주택(아파트형)이면 인접 대지경계선에서 2m 이상 띄웁니다.',
          ],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
  ],
  sourceText:
    '제30조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다. <개정 2018.7.19>[전문개정 2009.11.11][제목개정 2018.7.19]\n[별표 4] <개정 2025. 5. 19.>\n대지안의 공지기준 (제30조관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설 제외), 의료시설, 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상\n• 3미터 이상\n※ 2007년 5월 29일 이후 건축된 건축물의 의료시설로의 용도변경은 지방 건축위원회 심의를 거쳐 적용하지 않을 수 있다\n다. 문화 및 집회시설 (전시장 및 동‧식물원 제외), 종교시설, 장례식장\n• 1,000제곱미터 이상\n• 3미터 이상\n• 1,000제곱미터 미만\n• 1미터 이상\n라. 운수시설, 자동차관련시설(주차장, 운전학원 및 정비학원 제외), 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n마. 공동주택\n• 아파트 : 3미터 이상\n단,도시형생활주택(아파트형)은 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나. 공장, 자동차관련시설(운전학원 및 정비학원 제외), 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 판매시설, 숙박시설(일반숙박시설 제외), 문화 및 집회시설(전시장 및 동ㆍ 식물원 제외) 및 종교시설, 장례식장\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상\n• 1.5미터 이상\n• 1,000제곱미터 미만\n• 1미터 이상\n라. 공동주택 다만, 상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다.\n• 아파트 : 3미터 이상\n단, 도시형생활주택(아파트형)은 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
})
