import {
  byIndustrialZone,
  defineSetbackRules,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 담양군 건축 조례 제34조, 별표 2. 2026-12-25 법제처 원문(2026-08-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 담양군',
  sourceTitle: '담양군 건축 조례',
  sourceArticle: '제34조, 별표 2',
  officialId: '2159643',
  promulgationNo: '3094',
  effectiveFrom: '2026-08-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159643',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 4.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '3',
          '4.5',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 4.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '3',
          '4.5',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설',
      criteriaText: '․4.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '4.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '4.5',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3천제곱미터 이상인 교육연구시설(학교 및 도서관을 제외한다), 노유자시설, 운동시설, 업무시설, 위험물저장 및 처리시설, 자동차관련시설(세차장 제외)',
      criteriaText: '․4.5미터 이상',
      rules: [
        {
          uses: [
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위험물 저장 및 처리 시설',
          ],
          excludedUses: ['학교', '도서관'],
          minFloorAreaSqm: '3000',
          distanceM: '4.5',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '3000',
          conditions: [excludes('기타', '세차장')],
          distanceM: '4.5',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․아파트 : 4.5미터 이상\n․연립주택 : 2.0미터 이상\n․다세대주택 : 1.0미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4.5'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 의료시설, 분뇨 및 쓰레기처리시설,\n동물 및 식물관련 시설, 묘지관련시설, 장례식장',
      criteriaText:
        '․3.0미터 이상\n․바닥면적의 합계가 500제곱미터 이하인 동물 및 식물 관련시설의 경우 : 1.5미터 이상',
      rules: [
        {
          uses: [
            '의료시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
            '장례식장',
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500.01',
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '500.01',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '․1.0미터 이상',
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
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 3.0미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '3',
          '3',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․3.0미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 교육연구시설(학교 및 도서관을 제외한다), 노유자시설, 운동시설, 업무시설, 위험물저장 및 처리시설, 자동차관련시설(세차장 제외). 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․3.0미터 이상',
      rules: [
        {
          uses: [
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위험물 저장 및 처리 시설',
          ],
          excludedUses: ['학교', '도서관'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '세차장')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '․아 파 트 : 4.5미터 이상\n․연 립 주 택 : 1.5미터 이상\n․다세대주택 : 1.0미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4.5'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 의료시설, 분뇨 및 쓰레기 처리시설, 동물 및 식물 관련시설, 묘지관련시설, 장례식장',
      criteriaText:
        '․3.0미터 이상\n․바닥면적의 합계가 500제곱미터 이하인 동물 및 식물 관련시설의 경우 : 1.5미터 이상',
      rules: [
        {
          uses: [
            '의료시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
            '장례식장',
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500.01',
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '500.01',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. “가”~“바”의 이외 건축물',
      criteriaText: '․0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제34조(대지 안의 공지기준)\n① 법 제58조 및 영 제80조의2에 따른 건축선 및 인접대지 경계선으로부터 건축물의 각 부분(처마 끝, 발코니 및 계단을 포함한다)까지 띄어야 하는 거리는 별표 2에서 정하는 바에 의한다.\n② 제1항의 건축물의 각 부분이란 동 건축물 중 당해 용도(부속용도 포함)에 사용되는 부분을 말한다.\n〔별표 2〕<개정 2023.4.13.>\n대지 안의 공지 기준 (제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n조례에서 정하는 건축기준\n가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 4.5미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 4.5미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설\n․4.5미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3천제곱미터 이상인 교육연구시설(학교 및 도서관을 제외한다), 노유자시설, 운동시설, 업무시설, 위험물저장 및 처리시설, 자동차관련시설(세차장 제외)\n․4.5미터 이상\n마. 공동주택\n․아파트 : 4.5미터 이상\n․연립주택 : 2.0미터 이상\n․다세대주택 : 1.0미터 이상\n바. 그 밖에 의료시설, 분뇨 및 쓰레기처리시설,\n동물 및 식물관련 시설, 묘지관련시설, 장례식장\n․3.0미터 이상\n․바닥면적의 합계가 500제곱미터 이하인 동물 및 식물 관련시설의 경우 : 1.5미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․1.0미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 3.0미터 이상\n․준공업지역 외의 지역 : 3.0미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․3.0미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 교육연구시설(학교 및 도서관을 제외한다), 노유자시설, 운동시설, 업무시설, 위험물저장 및 처리시설, 자동차관련시설(세차장 제외). 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․3.0미터 이상\n마. 공동주택\n(상업지역에서 건축하는 공동주택을 제외한다)\n․아 파 트 : 4.5미터 이상\n․연 립 주 택 : 1.5미터 이상\n․다세대주택 : 1.0미터 이상\n바. 그 밖에 의료시설, 분뇨 및 쓰레기 처리시설, 동물 및 식물 관련시설, 묘지관련시설, 장례식장\n․3.0미터 이상\n․바닥면적의 합계가 500제곱미터 이하인 동물 및 식물 관련시설의 경우 : 1.5미터 이상\n사. “가”~“바”의 이외 건축물\n․0.5미터 이상\n※비고\n건축법시행령 별표2 비고3)에 따라 건축물의 부속용도에 해당하는 건축물에 대해서는 1.5미터이상 띄어야 한다.',
})
