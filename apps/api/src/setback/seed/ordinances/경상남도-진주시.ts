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

/** 진주시 건축조례 제38조, 별표 4, 별표 5. 2026-12-25 법제처 원문(2026-08-20 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 진주시',
  sourceTitle: '진주시 건축조례',
  sourceArticle: '제38조, 별표 4, 별표 5',
  officialId: '2164223',
  promulgationNo: '2214',
  effectiveFrom: '2026-08-20',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2164223',
  items: [
    {
      key: '건축선 1번',
      boundary: '건축선',
      facilityText:
        '1. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장을 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상',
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
      key: '건축선 2번',
      boundary: '건축선',
      facilityText:
        '2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 창고를 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상',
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
      key: '건축선 3번',
      boundary: '건축선',
      facilityText:
        '3. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 4번',
      boundary: '건축선',
      facilityText:
        '4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 노유자 시설, 운수시설, 의료시설(종합병원, 정신병원, 요양병원, 격리병원에 한함), 장례식장, 묘지관련시설',
      criteriaText: '․ 3미터 이상(장례식장의 경우 6미터 이상)',
      rules: [
        {
          uses: [
            '노유자시설',
            '운수시설',
            '종합병원',
            '정신병원',
            '요양병원',
            '격리병원',
            '묘지 관련 시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {uses: ['장례식장'], minFloorAreaSqm: '1000', distanceM: '6'},
      ],
    },
    {
      key: '건축선 5번',
      boundary: '건축선',
      facilityText: '5. 공동주택',
      criteriaText:
        '․ 아파트 : 6미터 이상(너비15미터 미만도로의 건축선에서는 4미터이상)\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          conditions: [excludes('도로접면', '너비 15m 미만 도로')],
          distanceM: '6',
        },
        {
          uses: ['아파트'],
          conditions: [applies('도로접면', '너비 15m 미만 도로')],
          distanceM: '4',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '건축선 6번',
      boundary: '건축선',
      facilityText: '6. 자동차관련시설(폐차장에 한한다)',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          conditions: [applies('기타', '폐차장')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 1번',
      boundary: '인접대지경계선',
      facilityText: '1. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '․ 1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 2번',
      boundary: '인접대지경계선',
      facilityText:
        '2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 2미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '인접대지경계선 3번',
      boundary: '인접대지경계선',
      facilityText:
        '3. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․ 2미터 이상',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '인접대지경계선 4번',
      boundary: '인접대지경계선',
      facilityText:
        '4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 노유자시설, 운수시설, 의료시설(종합병원, 정신병원, 요양병원, 격리병원에 한함), 장례식장, 묘지관련시설. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText: '․ 2미터 이상(장례식장의 경우 6미터 이상)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: [
            '노유자시설',
            '운수시설',
            '종합병원',
            '정신병원',
            '요양병원',
            '격리병원',
            '묘지 관련 시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '6',
        }),
      ],
    },
    {
      key: '인접대지경계선 5번',
      boundary: '인접대지경계선',
      facilityText:
        '5. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText:
        '․ 아파트 : 6미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '인접대지경계선 6번',
      boundary: '인접대지경계선',
      facilityText:
        '6. 위험물저장 및 처리시설, 자동차관련시설(폐차장에 한한다)',
      criteriaText: '․ 3미터 이상',
      rules: [
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '3'},
        {
          uses: ['자동차 관련 시설'],
          conditions: [applies('기타', '폐차장')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 7번',
      boundary: '인접대지경계선',
      facilityText: '7. 1란부터 6란까지 해당하지 않는 용도의 건축물',
      criteriaText: '․ 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제38조(대지안의 공지) 법 제58조 및 영 제80조의2에 따른 건축선으로부터 띄워야 하는 거리의 기준은 별표 4와 같고, 인접대지경계선으로부터 띄워야 하는 거리의 기준은 별표 5와 같다.\n【별표 4】 <개정 2024. 3. 15.>\n건축선으로부터 건축물까지 띄어야 하는 거리\n(제38조 관련)\n대상 건축물\n건축조례에서 정하는 건축기준\n1. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장을 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상\n2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 창고를 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상\n3. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n․ 3미터 이상\n4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 노유자 시설, 운수시설, 의료시설(종합병원, 정신병원, 요양병원, 격리병원에 한함), 장례식장, 묘지관련시설\n․ 3미터 이상(장례식장의 경우 6미터 이상)\n5. 공동주택\n․ 아파트 : 6미터 이상(너비15미터 미만도로의 건축선에서는 4미터이상)\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터 이상\n6. 자동차관련시설(폐차장에 한한다)\n․ 3미터 이상\n【별표 5】 <개정 2024. 3. 15.>\n인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n(제38조 관련)\n대상 건축물\n건축조례에서 정하는 건축기준\n1. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․ 1미터 이상\n2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)\n․ 준공업지역 : 2미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상\n3. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․ 2미터 이상\n4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 노유자시설, 운수시설, 의료시설(종합병원, 정신병원, 요양병원, 격리병원에 한함), 장례식장, 묘지관련시설. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n․ 2미터 이상(장례식장의 경우 6미터 이상)\n5. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n․ 아파트 : 6미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상\n6. 위험물저장 및 처리시설, 자동차관련시설(폐차장에 한한다)\n․ 3미터 이상\n7. 1란부터 6란까지 해당하지 않는 용도의 건축물\n․ 0.5미터 이상',
})
