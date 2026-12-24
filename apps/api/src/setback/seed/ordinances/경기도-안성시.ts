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
} from '@/setback/utils/zone-groups'

/** 안성시 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2026-09-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 안성시',
  sourceTitle: '안성시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2170075',
  promulgationNo: '2266',
  effectiveFrom: '2026-09-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2170075',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다) 건축물',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다) 건축물',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설, 노유자시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['운수시설', '의료시설', '노유자시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트: 6미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖의 건축물\n1) 한옥\n2) 12미터 이상 도로에 접한 모든 건축물(단, 2면 이상의 도로에 접한 경우 12미터 미만의 도로에 접한 부분은 제외)',
      criteriaText: '1) 처마선 및 외벽선 1미터 이상\n2) 1미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          conditions: [applies('도로접면', '너비 12m 이상 도로')],
          isFallback: true,
          distanceM: '1',
          notes: [
            '2면 이상의 도로에 접하면 너비 12m 미만 도로에 접한 부분은 제외됩니다.',
          ],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: 'ㆍ1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다) 건축물',
      criteriaText:
        'ㆍ준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설, 노유자시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설', '의료시설', '노유자시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        'ㆍ아파트 : 6미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상',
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
        '바. 그 밖에 건축물\n1) 한옥\n2) 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 창고(농림지역에 건축하는 창고에 한함)\n3) 그 밖의 모든 건축물',
      criteriaText:
        '1) 처마선 및 외벽선 1미터 이상\n2) 높이 9미터 이하 : 1.5미터 이상\n높이 9미터 초과 : 3미터 이상\n3) 0.5미터 이상. 다만, 인접대지경계\n.소유자와 합의한 경우는 제외한다.',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '200',
          zones: ['농림지역'],
          conditions: [excludes('기타', '높이 9m 초과')],
          distanceM: '1.5',
        },
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '200',
          zones: ['농림지역'],
          conditions: [applies('기타', '높이 9m 초과')],
          distanceM: '3',
        },
        {
          isFallback: true,
          distanceM: '0.5',
          notes: ['인접 대지경계 소유자와 합의한 경우는 제외됩니다.'],
        },
      ],
    },
  ],
  sourceText:
    '제34조(대지안의 공지) 법 제58조에 따라「국토의 계획 및 이용에 관한 법률」에 따른 용도지역ㆍ용도지구, 건축물의 용도 및 규모 등에 따라 건축선과 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다. <개정 2020.06.26.>\n[별표 4] <신설 2020.06.26.> <개정 2021.07.09., 2022.04.22.>\n대지안의 공지 기준(조례 제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다) 건축물\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다) 건축물\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설, 노유자시설\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트: 6미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상\n바. 그 밖의 건축물\n1) 한옥\n2) 12미터 이상 도로에 접한 모든 건축물(단, 2면 이상의 도로에 접한 경우 12미터 미만의 도로에 접한 부분은 제외)\n1) 처마선 및 외벽선 1미터 이상\n2) 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다) 건축물\nㆍ준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설, 노유자시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\nㆍ1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\nㆍ아파트 : 6미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상\n바. 그 밖에 건축물\n1) 한옥\n2) 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 창고(농림지역에 건축하는 창고에 한함)\n3) 그 밖의 모든 건축물\n1) 처마선 및 외벽선 1미터 이상\n2) 높이 9미터 이하 : 1.5미터 이상\n높이 9미터 초과 : 3미터 이상\n3) 0.5미터 이상. 다만, 인접대지경계\n.소유자와 합의한 경우는 제외한다.\n비고\n1) 제1호에 따른 건축물의 부속용도에 해당하는 건축물(바닥면적의 합계가 50제곱미터 미만인 것에 한정한다)에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 2분의 1로 완화하여 적용할 수 있다.',
})
