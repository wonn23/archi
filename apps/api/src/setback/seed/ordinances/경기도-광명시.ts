import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 광명시 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2026-12-22 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 광명시',
  sourceTitle: '광명시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2200043',
  promulgationNo: '3473',
  effectiveFrom: '2026-12-22',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2200043',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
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
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설, 의료시설 중 종합병원·장례식장, 운동시설 중 골프연습장,위험물저장 및 처리시설,운수시설, 업무시설,위락시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: [
            '종합병원',
            '장례식장',
            '골프연습장',
            '위험물 저장 및 처리 시설',
            '운수시설',
            '업무시설',
            '위락시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이 이용하는 건축물로서 교육연구시설(학교 및 도서관은 제외한다), 노유자시설, 운동시설(골프연습장 제외), 의료시설(종합병원·장례식장 제외)\n• 5,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '운동시설', '의료시설'],
          excludedUses: ['학교', '도서관', '골프연습장', '종합병원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {uses: ['노유자시설'], minFloorAreaSqm: '5000', distanceM: '3'},
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '• 아파트 : 3미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 기타 건축물',
      criteriaText: '• 1미터 이상',
      rules: [{isFallback: true, distanceM: '1'}],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물',
      criteriaText:
        '• 대지가 도로와 3면 이상을\n접하는 경우 : 1.5미터 이상\n• 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies(
              '별도대상',
              '시장정비사업 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목 1번째',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택 제외)',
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
      key: '제2호가목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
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
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설, 의료시설 중 종합병원·장례식장, 운동시설 중 골프연습장,위험물저장 및 처리시설,운수시설, 업무시설,위락시설\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: [
            '종합병원',
            '장례식장',
            '골프연습장',
            '위험물 저장 및 처리 시설',
            '운수시설',
            '업무시설',
            '위락시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 다중이 이용하는 건축물로서 교육연구시설(학교 및 도서관은 제외한다), 노유자시설, 운동시설(골프연습장 제외), 의료시설(종합병원·장례식장 제외)\n• 5,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '운동시설', '의료시설'],
          excludedUses: ['학교', '도서관', '골프연습장', '종합병원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {uses: ['노유자시설'], minFloorAreaSqm: '5000', distanceM: '3'},
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 공동주택((상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외)',
      criteriaText:
        '• 아파트 : 5미터 이상\n(30세대미만 3미터 이상)\n• 연립주택 : 2미터 이상\n(30세대미만 1.5미터 이상)\n• 다세대주택 : 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [excludes('기타', '30세대 미만')],
          distanceM: '5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [applies('기타', '30세대 미만')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택'],
          conditions: [excludes('기타', '30세대 미만')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택'],
          conditions: [applies('기타', '30세대 미만')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 기타 건축물',
      criteriaText: '• 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제34조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라서 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4와 같다.〈단서삭제 2022. 8. 2〉\n[별표 4]〈개정 2022. 8. 2〉\n대지안의 공지기준(제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설, 의료시설 중 종합병원·장례식장, 운동시설 중 골프연습장,위험물저장 및 처리시설,운수시설, 업무시설,위락시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 다중이 이용하는 건축물로서 교육연구시설(학교 및 도서관은 제외한다), 노유자시설, 운동시설(골프연습장 제외), 의료시설(종합병원·장례식장 제외)\n• 5,000제곱미터 이상\n• 3미터 이상\n라. 공동주택\n• 아파트 : 3미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n마. 기타 건축물\n• 1미터 이상\n바. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물\n• 대지가 도로와 3면 이상을\n접하는 경우 : 1.5미터 이상\n• 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물(공동주택 제외)\n• 1미터 이상\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n나. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설, 의료시설 중 종합병원·장례식장, 운동시설 중 골프연습장,위험물저장 및 처리시설,운수시설, 업무시설,위락시설\n• 1,000제곱미터 이상\n• 1.5미터 이상\n다. 다중이 이용하는 건축물로서 교육연구시설(학교 및 도서관은 제외한다), 노유자시설, 운동시설(골프연습장 제외), 의료시설(종합병원·장례식장 제외)\n• 5,000제곱미터 이상\n• 3미터 이상\n라. 공동주택((상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외)\n• 아파트 : 5미터 이상\n(30세대미만 3미터 이상)\n• 연립주택 : 2미터 이상\n(30세대미만 1.5미터 이상)\n• 다세대주택 : 1미터 이상\n마. 기타 건축물\n• 0.5미터 이상\n바. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물\n• 1미터 이상',
})
