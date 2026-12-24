import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 부안군 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2025-02-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 부안군',
  sourceTitle: '부안군 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2014971',
  promulgationNo: '2928',
  effectiveFrom: '2025-02-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2014971',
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
        '나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이 이용하는 건축물 중 운수시설․의료시설․교육연구시설중 학교 및 학원․노유자시설․운동시설․업무시설․위락시설․자동차관련시설․관광휴게시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학교',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '• 아파트 : 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '2'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 그 밖의 건축물\n• 1,000제곱미터 이상',
      criteriaText:
        '• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'},
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText:
        '• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물 중 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물 중 운수시설․의료시설․교육연구시설중 학교 및 학원․노유자시설․운동시설․업무시설․위락시설․자동차관련시설․관광휴게시설\n다만, 상업지역에 건축하는 건축물은 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학교',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 2터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖의 건축물\n다만, 맞벽건축물은 제외',
      criteriaText:
        '• 0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {
          isFallback: true,
          distanceM: '0.5',
          notes: ['맞벽건축물은 제외됩니다.'],
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제34조제2항제1호',
      boundary: '건축선',
      facilityText:
        '② 제1항에도 불구하고 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제2항 및 제3항에 따라 시장정비구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 상가건물을 건축하는 경우',
      criteriaText:
        '건축물의 대지가 도로와 3면 이상을 접하는 경우 : 1.5미터 이상\n건축물의 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상',
      rules: [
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
              '시장정비구역의 상가건물(도로와 3면 이상 접함)',
            ),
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
              '시장정비구역의 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제34조제2항제2호',
      boundary: '인접대지경계선',
      facilityText:
        '② 제1항에도 불구하고 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제2항 및 제3항에 따라 시장정비구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 상가건물을 건축하는 경우',
      criteriaText: '인접 대지경계선으로부터 띄어야 하는 거리 : 1미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비구역의 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제34조(대지안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n② 제1항에도 불구하고 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제2항 및 제3항에 따라 시장정비구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 상가건물을 건축하는 경우 건축선 및 인접 대지경계선으로부터 띄어야 하는 거리는 다음 각 호와 같다. <개정 2020.12.17.>1. 건축선으로부터 띄어야 하는 거리가. 건축물의 대지가 도로와 3면 이상을 접하는 경우 : 1.5미터 이상나. 건축물의 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상2. 인접 대지경계선으로부터 띄어야 하는 거리 : 1미터 이상\n[별표 4]\n대지안의 공지기준 (제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 다중이 이용하는 건축물 중 운수시설․의료시설․교육연구시설중 학교 및 학원․노유자시설․운동시설․업무시설․위락시설․자동차관련시설․관광휴게시설\n• 1,000제곱미터 이상\n• 3미터 이상\n라. 공동주택\n• 아파트 : 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n마. 그 밖의 건축물\n• 1,000제곱미터 이상\n• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물 중 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 1.5미터 이상\n라. 다중이 이용하는 건축물 중 운수시설․의료시설․교육연구시설중 학교 및 학원․노유자시설․운동시설․업무시설․위락시설․자동차관련시설․관광휴게시설\n다만, 상업지역에 건축하는 건축물은 제외\n• 1,000제곱미터 이상\n• 1.5미터 이상\n마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 2터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상\n바. 그 밖의 건축물\n다만, 맞벽건축물은 제외\n• 0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
})
