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

/** 옥천군 건축 조례 제38조, 별표 3. 2026-12-25 법제처 원문(2025-11-20 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 옥천군',
  sourceTitle: '옥천군 건축 조례',
  sourceArticle: '제38조, 별표 3',
  officialId: '2088227',
  promulgationNo: '3396',
  effectiveFrom: '2025-11-20',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2088227',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역\n3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에 건축하는 건축물은 제외한다)',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '3000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동 주택',
      criteriaText:
        '․ 아파트 : 5미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '5'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText: '바. 기타시설\n․ 위험물 저장 및 처리시설',
      criteriaText: '․ 주거지역 : 4미터 이상\n․ 기타지역 : 2미터 이상',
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
      facilityText: '바. 기타시설\n․ 자동차관련시설(주차장 제외)',
      criteriaText:
        '․ 주거지역 : 3미터 이상\n․ 기타지역 : 1미터 이상\n(상업지역 제외)',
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
      facilityText: '바. 기타시설\n․ 자원순환시설',
      criteriaText: '․ 주거지역 : 5미터 이상\n․ 기타지역 : 3미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '5',
        },
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText:
        '· 단독주택 : 1미터 이상\n· 단독주택 외의 건축물 : 2 미터 이상',
      rules: [
        {
          uses: ['단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          excludedUses: ['공동주택', '단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '․ 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에 건축하는 건축물은 제외한다)',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '3000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n(상업지역에 건축하는 건축물은 제외한다)',
      criteriaText:
        '․ 아파트 : 5미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 1.5미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '5'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText: '바. 기타시설\n․ 위험물 저장 및 처리시설',
      criteriaText: '․ 주거지역 : 4미터 이상\n․ 기타지역 : 2미터 이상',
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
      facilityText: '바. 기타시설\n․ 자동차관련시설\n(주차장 제외)',
      criteriaText:
        '․ 주거지역 : 3미터 이상\n․ 기타지역 : 1미터 이상(상업지역 제외)',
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
      facilityText: '바. 기타시설\n․ 자원순환시설',
      criteriaText: '․ 주거지역 : 5미터 이상\n․ 기타지역 : 3미터 이상',
      rules: [
        {
          uses: ['자원순환 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '5',
        },
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호바목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\n․ 동물 및 식물관련시설\n(축사, 도축장, 도계장)',
      criteriaText: '․ 2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '축사')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], distanceM: '2'},
      ],
    },
  ],
  sourceText:
    '제38조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n② 제43조제1항 적용대상에 대하여 제1항을 적용하지 아니한다.\n[별표 3]\n대지안의 공지 기준(제38조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에 건축하는 공장은 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에서 건축하는 창고는 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역\n3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n․ 3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에 건축하는 건축물은 제외한다)\n․ 3미터 이상\n마. 공동 주택\n․ 아파트 : 5미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상\n바. 기타시설\n․ 위험물 저장 및 처리시설\n․ 주거지역 : 4미터 이상\n․ 기타지역 : 2미터 이상\n․ 자동차관련시설(주차장 제외)\n․ 주거지역 : 3미터 이상\n․ 기타지역 : 1미터 이상\n(상업지역 제외)\n․ 자원순환시설\n․ 주거지역 : 5미터 이상\n․ 기타지역 : 3미터 이상\n비고 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위의 1/2이상은 띄어야 한다.\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n· 단독주택 : 1미터 이상\n· 단독주택 외의 건축물 : 2 미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따라 산업단지에서 건축하는 공장은 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n․ 1.5미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에 건축하는 건축물은 제외한다)\n․ 1.5미터 이상\n마. 공동주택\n(상업지역에 건축하는 건축물은 제외한다)\n․ 아파트 : 5미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 1.5미터 이상\n바. 기타시설\n․ 위험물 저장 및 처리시설\n․ 주거지역 : 4미터 이상\n․ 기타지역 : 2미터 이상\n․ 자동차관련시설\n(주차장 제외)\n․ 주거지역 : 3미터 이상\n․ 기타지역 : 1미터 이상(상업지역 제외)\n․ 자원순환시설\n․ 주거지역 : 5미터 이상\n․ 기타지역 : 3미터 이상\n․ 동물 및 식물관련시설\n(축사, 도축장, 도계장)\n․ 2미터 이상',
})
