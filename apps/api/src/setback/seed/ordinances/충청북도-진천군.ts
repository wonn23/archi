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

/** 진천군 건축 조례 제24조의2, 별표 3. 2026-12-25 법제처 원문(2026-12-21 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 진천군',
  sourceTitle: '진천군 건축 조례',
  sourceArticle: '제24조의2, 별표 3',
  officialId: '2199255',
  promulgationNo: '3372',
  effectiveFrom: '2026-12-21',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199255',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장 및 창고를 제외한다)',
      criteriaText: '3미터 이상\n(준공업지역 : 1.5미터 이상)',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText:
        '3미터 이상\n(바닥면적의 합계가 1천제곱미터 미만 : 2미터 이상)',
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
        {
          uses: ['판매시설', '종교시설'],
          maxFloorAreaSqm: '1000',
          distanceM: '2',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          maxFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이 이용하는 바닥면적의 합계가 2천제곱미터 이상인 운수시설, 의료시설 중 종합병원',
      criteriaText:
        '3미터 이상\n(바닥면적의 합계가 2천제곱미터 미만 : 2미터 이상)',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '2000',
          distanceM: '3',
        },
        {
          uses: ['운수시설', '종합병원'],
          maxFloorAreaSqm: '2000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호라목 1번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n아 파 트',
      criteriaText: '4미터 이상',
      rules: [{uses: ['아파트'], distanceM: '4'}],
    },
    {
      key: '제1호라목 2번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n연 립 주 택',
      criteriaText: '3미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '3'}],
    },
    {
      key: '제1호라목 3번째',
      boundary: '건축선',
      facilityText: '라. 공동주택\n다세대주택',
      criteriaText: '1미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText:
        '마. 기타시설\n․ 단독주택 중 다중주택·다가구주택(5가구이상), 교육연구시설, 노유자시설(경로당 및 재가노인복지시설은 제외한다), 업무시설 중 오피스텔, 숙박시설 중 일반숙박시설 및 생활숙박시설',
      criteriaText: '1미터 이상',
      rules: [
        {
          uses: [
            '다중주택',
            '교육연구시설',
            '오피스텔',
            '일반숙박시설',
            '생활숙박시설',
          ],
          distanceM: '1',
        },
        {
          uses: ['다가구주택'],
          conditions: [applies('기타', '5가구 이상')],
          distanceM: '1',
        },
        {
          uses: ['노유자시설'],
          conditions: [excludes('기타', '경로당 또는 재가노인복지시설')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText:
        '마. 기타시설\n․ 위험물저장 및 처리시설, 자동차관련시설, 동물 및 식물관련시설 중 축사,퇴비사',
      criteriaText: '2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자동차 관련 시설'],
          distanceM: '2',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '축사 또는 퇴비사')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText:
        '마. 기타시설\n․ 자원순환관련시설, 의료시설 중 격리병원, 장례식장',
      criteriaText:
        '6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)',
      rules: [
        {
          uses: ['자원순환 관련 시설', '격리병원', '장례식장'],
          distanceM: '6',
          notes: ['부속용도 중 사무공간은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호마목 4번째',
      boundary: '건축선',
      facilityText:
        '마. 기타시설\n․ 묘지관련시설, 동물 및 식물관련시설 중 도축장 및 도계장',
      criteriaText:
        '6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)',
      rules: [
        {
          uses: ['묘지 관련 시설', '도축장', '도계장'],
          distanceM: '6',
          notes: ['부속용도 중 사무공간은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: '1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: '2미터 이상\n(준공업지역 : 1미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText:
        '2미터 이상\n(바닥면적의 합계가 1천제곱미터 미만 : 1미터 이상)',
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
        {
          uses: ['판매시설', '종교시설'],
          maxFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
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
        '라. 다중이 이용하는 바닥면적의 합계가 2천제곱미터 이상인 운수시설, 의료시설 중 종합병원. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText:
        '3미터 이상\n(바닥면적의 합계가 2천제곱미터 미만 : 1미터 이상)',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['운수시설', '종합병원'],
          maxFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택\n(상업지역에서 건축하는 건축물을 제외한다)\n아 파 트',
      criteriaText: '6미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택\n(상업지역에서 건축하는 건축물을 제외한다)\n연 립 주 택',
      criteriaText: '3미터 이상',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택\n(상업지역에서 건축하는 건축물을 제외한다)\n다세대주택',
      criteriaText: '1미터 이상',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\n(상업지역에서 건축하는 건축물을 제외한다)\n․ 단독주택 중 다중주택·다가구주택(5가구이상), 교육연구시설, 노유자시설(경로당 및 재가노인복지시설은 제외한다), 업무시설 중 오피스텔, 숙박시설 중 일반숙박시설 및 생활숙박시설',
      criteriaText: '1미터 이상',
      rules: [
        {
          uses: [
            '다중주택',
            '교육연구시설',
            '오피스텔',
            '일반숙박시설',
            '생활숙박시설',
          ],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
        {
          uses: ['다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '5가구 이상')],
          distanceM: '1',
        },
        {
          uses: ['노유자시설'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '경로당 또는 재가노인복지시설')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\n(상업지역에서 건축하는 건축물을 제외한다)\n․ 위험물저장 및 처리시설, 자동차관련시설, 동물 및 식물관련시설 중 축사,퇴비사',
      criteriaText: '2미터 이상\n(주거지역은 3미터이상)',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자동차 관련 시설'],
          excludedZones: [
            ...COMMERCIAL_ZONES,
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          excludedZones: [
            ...COMMERCIAL_ZONES,
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [applies('기타', '축사 또는 퇴비사')],
          distanceM: '2',
        },
        {
          uses: ['위험물 저장 및 처리 시설', '자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [applies('기타', '축사 또는 퇴비사')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호바목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\n(상업지역에서 건축하는 건축물을 제외한다)\n․ 자원순환관련시설, 의료시설 중 격리병원, 장례식장',
      criteriaText:
        '6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)',
      rules: [
        {
          uses: ['자원순환 관련 시설', '격리병원', '장례식장'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
          notes: ['부속용도 중 사무공간은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제2호바목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타시설\n(상업지역에서 건축하는 건축물을 제외한다)\n․ 묘지관련시설, 동물 및 식물관련시설 중 도축장 및 도계장',
      criteriaText:
        '6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)',
      rules: [
        {
          uses: ['묘지 관련 시설', '도축장', '도계장'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
          notes: ['부속용도 중 사무공간은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물',
      criteriaText: '0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제24조의2(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경 하는 경우에 있어서 건축선 및 인접 대지 경계선으로부터 건축물의 각 부분까지 띄워야 하는 거리의 기준은 별표 3과 같다.\n[별표 3]\n대지안의 공지 (제24조의2 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장 및 창고를 제외한다)\n3미터 이상\n(준공업지역 : 1.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n3미터 이상\n(바닥면적의 합계가 1천제곱미터 미만 : 2미터 이상)\n다. 다중이 이용하는 바닥면적의 합계가 2천제곱미터 이상인 운수시설, 의료시설 중 종합병원\n3미터 이상\n(바닥면적의 합계가 2천제곱미터 미만 : 2미터 이상)\n라. 공동주택\n아 파 트\n4미터 이상\n연 립 주 택\n3미터 이상\n다세대주택\n1미터 이상\n마. 기타시설\n․ 단독주택 중 다중주택·다가구주택(5가구이상), 교육연구시설, 노유자시설(경로당 및 재가노인복지시설은 제외한다), 업무시설 중 오피스텔, 숙박시설 중 일반숙박시설 및 생활숙박시설\n1미터 이상\n․ 위험물저장 및 처리시설, 자동차관련시설, 동물 및 식물관련시설 중 축사,퇴비사\n2미터 이상\n․ 자원순환관련시설, 의료시설 중 격리병원, 장례식장\n6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)\n․ 묘지관련시설, 동물 및 식물관련시설 중 도축장 및 도계장\n6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n2미터 이상\n(준공업지역 : 1미터 이상)\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n2미터 이상\n(바닥면적의 합계가 1천제곱미터 미만 : 1미터 이상)\n라. 다중이 이용하는 바닥면적의 합계가 2천제곱미터 이상인 운수시설, 의료시설 중 종합병원. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n3미터 이상\n(바닥면적의 합계가 2천제곱미터 미만 : 1미터 이상)\n마. 공동주택\n(상업지역에서 건축하는 건축물을 제외한다)\n아 파 트\n6미터 이상\n연 립 주 택\n3미터 이상\n다세대주택\n1미터 이상\n바. 기타시설\n(상업지역에서 건축하는 건축물을 제외한다)\n․ 단독주택 중 다중주택·다가구주택(5가구이상), 교육연구시설, 노유자시설(경로당 및 재가노인복지시설은 제외한다), 업무시설 중 오피스텔, 숙박시설 중 일반숙박시설 및 생활숙박시설\n1미터 이상\n․ 위험물저장 및 처리시설, 자동차관련시설, 동물 및 식물관련시설 중 축사,퇴비사\n2미터 이상\n(주거지역은 3미터이상)\n․ 자원순환관련시설, 의료시설 중 격리병원, 장례식장\n6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)\n․ 묘지관련시설, 동물 및 식물관련시설 중 도축장 및 도계장\n6미터 이상\n(단, 부속용도 중 사무공간 용도에 한해 0.5미터를 적용한다)\n사. 그 밖에 건축물\n0.5미터 이상',
})
