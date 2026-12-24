import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 여수시 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2026-08-14 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 여수시',
  sourceTitle: '여수시 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2161951',
  promulgationNo: '2301',
  effectiveFrom: '2026-08-14',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2161951',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.)',
      criteriaText:
        'ㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3.0미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.)',
      criteriaText:
        'ㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3.0미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다.) 및 종교시설',
      criteriaText: 'ㆍ3.0미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 운수시설 중 여객자동차터미널, 의료시설 중 종합병원과 16층 이상인 건축물(공동주택은 제외한다.)',
      criteriaText: 'ㆍ3.0미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '3',
        },
        {uses: ['종합병원'], minFloorAreaSqm: '5000', distanceM: '3'},
        {
          excludedUses: ['공동주택'],
          conditions: [floorsFrom(16)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트 :\n4.5미터 이상\nㆍ연립주택 :\n2.0미터 이상\nㆍ다세대주택 :\n1.0미터 이상',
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
        '바. 그 밖에 건축물\nㆍ 장례식장(의료시설의 부수시설을 포함한다.)\nㆍ 연면적의 합계가 5천제곱미터 이상인 건축물(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 및 창고는 제외하고, 2면 이상의 도로에 접할 경우 주도로에 한한다.)',
      criteriaText: 'ㆍ3.0미터 이상\n(한옥의 경우에는 1미터 이상)',
      rules: [
        {uses: ['장례식장'], distanceM: '3'},
        {
          excludedUses: ['공장', '창고시설'],
          minFloorAreaSqm: '5000',
          isFallback: true,
          distanceM: '3',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
        {
          uses: ['공장', '창고시설'],
          minFloorAreaSqm: '5000',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          isFallback: true,
          distanceM: '3',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
        {conditions: [applies('별도대상', '한옥')], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: 'ㆍ1.0미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 :\n1.0미터 이상\nㆍ준공업지역 외의 지역 :\n1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다.) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: 'ㆍ1.5미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 운수시설 중 여객자동차터미널, 의료시설 중 종합병원과 16층 이상인 건축물(공동주택은 제외한다) 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축하는 건축물은 제외한다.',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종합병원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          excludedUses: ['공동주택'],
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        'ㆍ아파트 :\n4.5미터 이상\nㆍ연립주택 :\n1.5미터 이상\nㆍ다세대주택 :\n1.0미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4.5'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물(다만, 상업지역에서 건축하는 건축물은 제외한다.)\nㆍ 장례식장(의료시설의 부수시설을 포함한다.)\nㆍ 연면적의 합계가 5천제곱미터 이상인 건축물(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 및 창고는 제외한다.)',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {uses: ['장례식장'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {
          excludedUses: ['공장', '창고시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          isFallback: true,
          distanceM: '1.5',
        },
        {
          uses: ['공장', '창고시설'],
          minFloorAreaSqm: '5000',
          excludedZones: ['전용공업지역', '일반공업지역', ...COMMERCIAL_ZONES],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          isFallback: true,
          distanceM: '1.5',
        },
      ],
    },
  ],
  sourceText:
    '제32조(대지안의 공지) 법 제58조에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3]대지 안의 공지 기준(개정 2022. 4. 21.)\n대지 안의 공지 기준(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.)\nㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3.0미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.)\nㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3.0미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다.) 및 종교시설\nㆍ3.0미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 운수시설 중 여객자동차터미널, 의료시설 중 종합병원과 16층 이상인 건축물(공동주택은 제외한다.)\nㆍ3.0미터 이상\n마. 공동주택\nㆍ아파트 :\n4.5미터 이상\nㆍ연립주택 :\n2.0미터 이상\nㆍ다세대주택 :\n1.0미터 이상\n바. 그 밖에 건축물\nㆍ 장례식장(의료시설의 부수시설을 포함한다.)\nㆍ 연면적의 합계가 5천제곱미터 이상인 건축물(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 및 창고는 제외하고, 2면 이상의 도로에 접할 경우 주도로에 한한다.)\nㆍ3.0미터 이상\n(한옥의 경우에는 1미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ1.0미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역 :\n1.0미터 이상\nㆍ준공업지역 외의 지역 :\n1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다.) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5천제곱미터 이상인 운수시설 중 여객자동차터미널, 의료시설 중 종합병원과 16층 이상인 건축물(공동주택은 제외한다) 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축하는 건축물은 제외한다.\nㆍ1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ아파트 :\n4.5미터 이상\nㆍ연립주택 :\n1.5미터 이상\nㆍ다세대주택 :\n1.0미터 이상\n바. 그 밖에 건축물(다만, 상업지역에서 건축하는 건축물은 제외한다.)\nㆍ 장례식장(의료시설의 부수시설을 포함한다.)\nㆍ 연면적의 합계가 5천제곱미터 이상인 건축물(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 및 창고는 제외한다.)\nㆍ1.5미터 이상\n비고 :\n1. 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 부분에 대해서는 제1호 및 제2호를 적용하지 아니한다.\n2. 제2호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준을 2분의 1로 완화하여 적용한다.',
})
