import {
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 청도군 건축조례 제36조, 별표 3. 2026-12-25 법제처 원문(2026-12-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 청도군',
  sourceTitle: '청도군 건축조례',
  sourceArticle: '제36조, 별표 3',
  officialId: '2200829',
  promulgationNo: '2737',
  effectiveFrom: '2026-12-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2200829',
  items: [
    {
      key: '제1호가목 1번째',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다)\n준공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호가목 2번째',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다)\n준공업지역\n외의 지역',
      criteriaText: '3.0미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목 1번째',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고는 제외한다)\n준공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호나목 2번째',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고는 제외한다)\n준공업지역\n외의 지역',
      criteriaText: '3.0미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설\n모 든 지 역',
      criteriaText: '3.0미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 위락시설, 장례시설\n모 든 지 역',
      criteriaText: '3.0미터 이상',
      rules: [
        {
          uses: ['운수시설', '의료시설', '위락시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n모 든 지 역\n아 파 트',
      criteriaText: '4.0미터 이상',
      rules: [{uses: ['아파트'], distanceM: '4'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n모 든 지 역\n연 립 주택',
      criteriaText: '3.0미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '3'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n모 든 지 역\n다세대주택',
      criteriaText: '2.0미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '2'}],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
        {
          uses: ['자동차 관련 시설'],
          zones: ['준공업지역'],
          conditions: [
            excludes('기타', '주차장 또는 세차장'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText:
        '바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역\n외의 지역',
      criteriaText: '2.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          excludedZones: ['일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: ['일반공업지역', '준공업지역'],
          conditions: [
            excludes('기타', '주차장 또는 세차장'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목2)',
      boundary: '건축선',
      facilityText: '2) 숙박시설 중 일반숙박시설\n모 든 지 역',
      criteriaText: '3.0미터 이상',
      rules: [{uses: ['일반숙박시설'], distanceM: '3'}],
    },
    {
      key: '제1호바목3)',
      boundary: '건축선',
      facilityText: '3) 단독주택 중 다중·다가구주택\n모 든 지 역',
      criteriaText: '1.0미터 이상',
      rules: [{uses: ['다중주택', '다가구주택'], distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거 지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역\n외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설.\n상업지역 외의 지역',
      criteriaText: '2.0미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로 해당 용도로 쓰는 바닥면적 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 위락시설, 장례시설\n모 든 지 역',
      criteriaText: '2.0미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설', '의료시설', '위락시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        }),
      ],
    },
    {
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모 든 지 역\n아 파 트',
      criteriaText: '3.0미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모 든 지 역\n연 립 주택',
      criteriaText: '2.0미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모 든 지 역\n다세대주택',
      criteriaText: '1.0미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
        {
          uses: ['자동차 관련 시설'],
          zones: ['준공업지역'],
          conditions: [
            excludes('기타', '주차장 또는 세차장'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역\n외의 지역',
      criteriaText: '2.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          excludedZones: ['일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: ['일반공업지역', '준공업지역'],
          conditions: [
            excludes('기타', '주차장 또는 세차장'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목2)',
      boundary: '인접대지경계선',
      facilityText: '2) 숙박시설 중 일반숙박시설\n모 든 지 역',
      criteriaText: '2.0미터 이상',
      rules: [{uses: ['일반숙박시설'], distanceM: '2'}],
    },
    {
      key: '제2호바목3)',
      boundary: '인접대지경계선',
      facilityText: '3) 단독주택 중 다중·다가구주택\n상업지역 외의 지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['다중주택', '다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제36조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n【별표 3】<개정 2022. 4. 13.>\n대지안의 공지기준 (제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 할 거리\n대 상 건 축 물\n지역구분\n건축조례에서 정하는 건축기존\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다)\n준공업지역\n1.5미터 이상\n준공업지역\n외의 지역\n3.0미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고는 제외한다)\n준공업지역\n1.5미터 이상\n준공업지역\n외의 지역\n3.0미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설\n모 든 지 역\n3.0미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 위락시설, 장례시설\n모 든 지 역\n3.0미터 이상\n마. 공동주택\n모 든 지 역\n아 파 트\n4.0미터 이상\n연 립 주택\n3.0미터 이상\n다세대주택\n2.0미터 이상\n바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역\n1.0미터 이상\n준공업지역\n외의 지역\n2.0미터 이상\n2) 숙박시설 중 일반숙박시설\n모 든 지 역\n3.0미터 이상\n3) 단독주택 중 다중·다가구주택\n모 든 지 역\n1.0미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 할 거리\n대 상 건 축 물\n구 분\n건축조례에서 정하는 건축기존\n가. 전용주거 지역에 건축하는 건축물(공동주택을 제외한다)\n1.0미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준공업지역\n1.0미터 이상\n준공업지역\n외의 지역\n1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설.\n상업지역 외의 지역\n2.0미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로 해당 용도로 쓰는 바닥면적 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 위락시설, 장례시설\n모 든 지 역\n2.0미터 이상\n마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n모 든 지 역\n아 파 트\n3.0미터 이상\n연 립 주택\n2.0미터 이상\n다세대주택\n1.0미터 이상\n바. 그밖에 건축물\n1) 위험물저장 및 처리시설, 자동차관련시설 (주차장, 세차장은 제외한다), 자원순환시설\n※ 일반공업지역 또는『산업입지개발에관한법률』에 따른 산업단지에서 건축하는 것은 제외한다.\n준공업지역\n1.0미터 이상\n준공업지역\n외의 지역\n2.0미터 이상\n2) 숙박시설 중 일반숙박시설\n모 든 지 역\n2.0미터 이상\n3) 단독주택 중 다중·다가구주택\n상업지역 외의 지역\n1.0미터 이상\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지, 2016년 7월 1일부터 2019년 6월 30일까지 또는 2021년 11월 2일부터 2024년 11월 1일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 2분의 1로 완화하여 적용한다.',
})
