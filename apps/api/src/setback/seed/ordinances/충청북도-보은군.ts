import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 보은군 건축 조례 제34조, 별표 3. 2026-12-25 법제처 원문(2025-06-27 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 보은군',
  sourceTitle: '보은군 건축 조례',
  sourceArticle: '제34조, 별표 3',
  officialId: '2046641',
  promulgationNo: '3004',
  effectiveFrom: '2025-06-27',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2046641',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역 :\n3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 3미터 이상',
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
      facilityText: '라. 영 제2조제17호에서 정하는 다중이용건축물',
      criteriaText: 'ㆍ 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동 주택',
      criteriaText:
        'ㆍ 아파트 : 6미터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText: '바. 기타시설\nㆍ 위험물 저장 및 처리시설',
      criteriaText: 'ㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText: '바. 기타시설\nㆍ 자동차관련시설(주차장 제외)',
      criteriaText:
        'ㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 1미터 이상\n(상업지역 제외)',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차장')],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [excludes('기타', '주차장')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 3번째',
      boundary: '건축선',
      facilityText: '바. 기타시설\nㆍ 자원순환 관련 시설',
      criteriaText: 'ㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 5미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 그 밖의 건축물로서 바닥면적의 합계가\n1,000제곱미터 이상의 모든 건축물',
      criteriaText: 'ㆍ1미터 이상',
      rules: [{minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: 'ㆍ 1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역 :\n1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 1.5미터 이상',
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
        '라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: 'ㆍ 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택\n(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        'ㆍ 아파트 : 5미터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '5'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText: '바. 기타시설\nㆍ 위험물 저장 및 처리시설',
      criteriaText: 'ㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText: '바. 기타시설\nㆍ 자동차관련시설(주차장 제외)',
      criteriaText:
        'ㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 1미터 이상\n(상업지역 제외)',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차장')],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [excludes('기타', '주차장')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호바목 3번째',
      boundary: '인접대지경계선',
      facilityText: '바. 기타시설\nㆍ 자원순환 관련 시설',
      criteriaText: 'ㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 5미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제2호바목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\nㆍ 동물 및 식물관련시설(축사,\n도축장, 도계장)',
      criteriaText: 'ㆍ 2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '축사')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], distanceM: '2'},
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 위에서 정하지 않은 건축물',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제34조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄워야 하는 거리의 기준은 별표 3과 같다. 다만, 해당 주된 건축물의 부속용도로 쓰이는 영 제2조제12호의 부속건축물(연면적 50제곱미터 이하)은 최소 0.5미터 이상을 띄워야 한다. <개정 2018.12.14., 2023. 6. 30.>[제33조에서 이동, 종전 제34조는 제33조로 이동<2023. 6. 30.>]\n[별표 3] <개정 2023. 6. 30.>\n대지안의 공지 기준(제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역 :\n3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)\nㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 3미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물\nㆍ 3미터 이상\n마. 공동 주택\nㆍ 아파트 : 6미터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상\n바. 기타시설\nㆍ 위험물 저장 및 처리시설\nㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 2미터 이상\nㆍ 자동차관련시설(주차장 제외)\nㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 1미터 이상\n(상업지역 제외)\nㆍ 자원순환 관련 시설\nㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 5미터 이상\n사. 그 밖의 건축물로서 바닥면적의 합계가\n1,000제곱미터 이상의 모든 건축물\nㆍ1미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\nㆍ 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역 :\n1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 1.5미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\nㆍ 1.5미터 이상\n마. 공동주택\n(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ 아파트 : 5미터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 1.5미터 이상\n바. 기타시설\nㆍ 위험물 저장 및 처리시설\nㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 2미터 이상\nㆍ 자동차관련시설(주차장 제외)\nㆍ 주거지역 : 3미터 이상\nㆍ 기타지역 : 1미터 이상\n(상업지역 제외)\nㆍ 자원순환 관련 시설\nㆍ 주거지역 : 4미터 이상\nㆍ 기타지역 : 5미터 이상\nㆍ 동물 및 식물관련시설(축사,\n도축장, 도계장)\nㆍ 2미터 이상\n사. 위에서 정하지 않은 건축물\nㆍ0.5미터 이상',
})
