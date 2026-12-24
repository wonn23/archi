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

/** 공주시 건축 조례 제30조, 별표 3. 2026-12-25 법제처 원문(2026-04-15 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 공주시',
  sourceTitle: '공주시 건축 조례',
  sourceArticle: '제30조, 별표 3',
  officialId: '2122877',
  promulgationNo: '1957',
  effectiveFrom: '2026-04-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2122877',
  items: [
    {
      key: '인접대지경계선 1번',
      boundary: '인접대지경계선',
      facilityText: '1. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '․1미터(한옥의 경우 처마선 0.5미터, 외벽선 1미터)이상',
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
      key: '건축선 2번',
      boundary: '건축선',
      facilityText:
        '2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역이나 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 제외)',
      criteriaText: '․준 공업지역:\n1.5미터 이상\n․그 밖에 지역:\n3미터 이상',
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
      key: '인접대지경계선 2번',
      boundary: '인접대지경계선',
      facilityText:
        '2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역이나 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 제외)',
      criteriaText: '․준 공업지역:\n1미터 이상\n․그 밖에 지역:\n3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '3',
        ),
      ],
    },
    {
      key: '건축선 3번',
      boundary: '건축선',
      facilityText:
        '3. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역이나 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고 제외)',
      criteriaText: '․준 공업지역:\n1.5미터 이상\n․그 밖에 지역:\n3미터 이상',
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
      key: '건축선 4번',
      boundary: '건축선',
      facilityText:
        '4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설, 판매시설, 운수시설, 의료시설(종합병원에 한함), 숙박시설(일반숙박시설은 제외한다)',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: [
            '문화 및 집회시설',
            '종교시설',
            '판매시설',
            '운수시설',
            '종합병원',
            '숙박시설',
          ],
          excludedUses: ['전시장', '동식물원', '일반숙박시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 4번',
      boundary: '인접대지경계선',
      facilityText:
        '4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설, 판매시설, 운수시설, 의료시설(종합병원에 한함), 숙박시설(일반숙박시설은 제외한다)',
      criteriaText: '․상업지역 제외\n․3미터 이상\n(5층 이하 2미터 이상)',
      rules: [
        {
          uses: ['문화 및 집회시설', '숙박시설'],
          excludedUses: ['전시장', '동식물원', '일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [{...floorsFrom(6), effect: '맞으면제외'}],
          distanceM: '2',
        },
        {
          uses: ['종교시설', '판매시설', '운수시설', '종합병원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [{...floorsFrom(6), effect: '맞으면제외'}],
          distanceM: '2',
        },
        {
          uses: ['문화 및 집회시설', '숙박시설'],
          excludedUses: ['전시장', '동식물원', '일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(6)],
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '운수시설', '종합병원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(6)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 5번가목',
      boundary: '건축선',
      facilityText: '5. 공동주택\n가. 아파트',
      criteriaText: '․4미터 이상',
      rules: [{uses: ['아파트'], distanceM: '4'}],
    },
    {
      key: '인접대지경계선 5번가목',
      boundary: '인접대지경계선',
      facilityText: '5. 공동주택\n․상업지역 제외\n가. 아파트',
      criteriaText: '․6미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
      ],
    },
    {
      key: '건축선 5번나목',
      boundary: '건축선',
      facilityText: '5. 공동주택\n나. 연립주택',
      criteriaText: '․2미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 5번나목',
      boundary: '인접대지경계선',
      facilityText: '5. 공동주택\n․상업지역 제외\n나. 연립주택',
      criteriaText: '․3미터 이상\n(3층 이하 2미터 이상)',
      rules: [
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [{...floorsFrom(4), effect: '맞으면제외'}],
          distanceM: '2',
        },
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(4)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 5번다목',
      boundary: '건축선',
      facilityText: '5. 공동주택\n다. 다세대주택',
      criteriaText: '․1미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '인접대지경계선 5번다목',
      boundary: '인접대지경계선',
      facilityText: '5. 공동주택\n․상업지역 제외\n다. 다세대주택',
      criteriaText: '․3미터 이상\n(3층 이하 2미터 이상, 2층 이하 1 미터 이상)',
      rules: [
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [{...floorsFrom(3), effect: '맞으면제외'}],
          distanceM: '1',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(3), {...floorsFrom(4), effect: '맞으면제외'}],
          distanceM: '2',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(4)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 가목',
      boundary: '건축선',
      facilityText: '가. 위험물 저장 및 처리시설',
      criteriaText: '․2미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 가목',
      boundary: '인접대지경계선',
      facilityText: '가. 위험물 저장 및 처리시설',
      criteriaText: '․2미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '건축선 나목',
      boundary: '건축선',
      facilityText: '나. 자원순환 관련 시설, 묘지 관련 시 설, 장례식장',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설', '묘지 관련 시설', '장례식장'],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 나목',
      boundary: '인접대지경계선',
      facilityText: '나. 자원순환 관련 시설, 묘지 관련 시 설, 장례식장',
      criteriaText: '․6미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설', '묘지 관련 시설', '장례식장'],
          distanceM: '6',
        },
      ],
    },
    {
      key: '건축선 다목',
      boundary: '건축선',
      facilityText:
        '다. 동물 및 식물관련시설 중 축사·도 축장·도계장\n1) 연면적합계 1,000제곱미터 미만\n2) 연면적합계 1,000제곱미터 이상',
      criteriaText: '․3미터 이상\n․5미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '1000', distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '5',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '1000', distanceM: '5'},
      ],
    },
    {
      key: '인접대지경계선 다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 동물 및 식물관련시설 중 축사·도 축장·도계장\n1) 연면적합계 1,000제곱미터 미만\n2) 연면적합계 1,000제곱미터 이상',
      criteriaText: '․2미터 이상\n․6미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '1000', distanceM: '2'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '6',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '1000', distanceM: '6'},
      ],
    },
  ],
  sourceText:
    '제30조(대지 안의 공지) 법 제58조와 영 제80조의2에 따라 건축선이나 인접대지 경계선에서 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다.\n[별표 3] <개정 2015.10.28.>\n대지의 공지 기준(제30조 관련)\n대상 건축물\n건축선에서 건축물까지\n띄어야 하는 거리\n인접대지경계선에서 건축물까지\n띄어야 하는 거리\n1. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n-\n․1미터(한옥의 경우 처마선 0.5미터, 외벽선 1미터)이상\n2. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역이나 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장 제외)\n․준 공업지역:\n1.5미터 이상\n․그 밖에 지역:\n3미터 이상\n․준 공업지역:\n1미터 이상\n․그 밖에 지역:\n3미터 이상\n3. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역이나 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고 제외)\n․준 공업지역:\n1.5미터 이상\n․그 밖에 지역:\n3미터 이상\n-\n4. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설, 판매시설, 운수시설, 의료시설(종합병원에 한함), 숙박시설(일반숙박시설은 제외한다)\n․3미터 이상\n․상업지역 제외\n․3미터 이상\n(5층 이하 2미터 이상)\n5. 공동주택\n․상업지역 제외\n가. 아파트\n․4미터 이상\n․6미터 이상\n나. 연립주택\n․2미터 이상\n․3미터 이상\n(3층 이하 2미터 이상)\n다. 다세대주택\n․1미터 이상\n․3미터 이상\n(3층 이하 2미터 이상, 2층 이하 1 미터 이상)\n6. 그 밖에 건축물\n가. 위험물 저장 및 처리시설\n․2미터 이상\n․2미터 이상\n나. 자원순환 관련 시설, 묘지 관련 시 설, 장례식장\n․3미터 이상\n․6미터 이상\n다. 동물 및 식물관련시설 중 축사·도 축장·도계장\n1) 연면적합계 1,000제곱미터 미만\n2) 연면적합계 1,000제곱미터 이상\n․3미터 이상\n․5미터 이상\n․2미터 이상\n․6미터 이상',
})
