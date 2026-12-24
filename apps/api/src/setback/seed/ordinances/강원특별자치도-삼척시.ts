import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {EXCLUSIVE_RESIDENTIAL_ZONES} from '@/setback/utils/zone-groups'

/** 삼척시 건축 조례 제37조, 별표 4. 2026-12-25 법제처 원문(2024-08-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 삼척시',
  sourceTitle: '삼척시 건축 조례',
  sourceArticle: '제37조, 별표 4',
  officialId: '1964129',
  promulgationNo: '1638',
  effectiveFrom: '2024-08-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1964129',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축 하는 공장을 제외한다)',
      criteriaText:
        '･ 준공업지역 : 1.5m 이상\n･ 준공업지역 외의 지역 : 3m 이상',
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
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        '･ 준공업지역 : 1.5m 이상\n･ 준공업지역 외의 지역 : 3m 이상',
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
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동･식물원을 제외한다) 및 종교시설',
      criteriaText: '･ 3m 이상',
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
        '라. 운수시설, 의료시설 중 종합병원 또는 운동시설의 용도에 쓰이는 바닥면적의 합계가 1,000제곱미터 이상인 건축물 및 16층 이상인 모든 건축물',
      criteriaText: '･ 3m 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '운동시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '･ 아파트 3m 이상\n･ 연립주택 2m 이상\n･ 다세대주택 1m 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원을 제외한다), 숙박시설(일반숙박시설에 한한다), 업무시설, 위락시설, 장례시설',
      criteriaText:
        '･ 1m 이상(한옥의 경우에는 처마선 0.5m\n이상, 외벽선 1.5m 이상)',
      rules: [
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원'],
          minFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: ['일반숙박시설', '업무시설', '위락시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
        {
          uses: ['일반숙박시설', '업무시설', '위락시설', '장례식장'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['일반숙박시설', '업무시설', '위락시설', '장례식장'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText:
        '･ 1m 이상(한옥의 경우에는 처마선 1m\n이상, 외벽선 2m 이상)',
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
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장 및 창고를 제외한다)',
      criteriaText:
        '･ 준공업지역 : 1m 이상\n･ 준공업지역 외의 지역 : 1.5m 이상',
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
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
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
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동･식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText: '･ 3m 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        }),
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 운수시설, 의료시설 중 종합병원 또는 운동시설의 용도에 쓰이는 바닥면적의 합계가 1,000제곱미터 이상인 건축물 및 16층 이상인 모든 건축물. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText: '･ 3m 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설', '종합병원', '운동시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '3',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택을 제외한다)',
      criteriaText:
        '･ 아파트 6m 이상\n･ 연립주택 3m 이상\n･ 다세대주택 2m 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 기타 건축물\n(1) 의료시설(정신병원･격리병원･요양병원에 한한다), 위험물저장 및 처리시설, 자동차관련시설(주차장･세차장 및 매매장을 제외 한다.), 장례시설\n(2) 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 숙박시설(일반숙박시설에 한한다), 업무시설, 위락시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n(3) 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 미만인 업무시설, 위락시설 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n(4) 그 밖의 모든 건축물(「건축법」제59조에 따라 맞벽 건축 적용 건축물은 제외한다)',
      criteriaText:
        '･ 3m 이상\n･ 2m 이상\n･ 1m 이상\n･ 0.5m 이상(한옥의 경우에는 처마선 0.5m 이상, 외벽선 1.5m 이상)',
      rules: [
        {
          uses: [
            '정신병원',
            '격리병원',
            '요양병원',
            '위험물 저장 및 처리 시설',
            '장례식장',
          ],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          conditions: [excludes('기타', '주차장, 세차장 또는 매매장')],
          distanceM: '3',
        },
        ...exceptSprinkledInCommercial({
          uses: ['일반숙박시설', '업무시설', '위락시설'],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['업무시설', '위락시설', '종교시설'],
          maxFloorAreaSqm: '1000',
          distanceM: '1',
        }),
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제37조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도 변경하는 경우 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4와 같다.\n[별표 4]\n대지안의 공지 기준(제37조 관련)\n1. 건축선으로부터 건축물의 각 부분까지 띄어야 하는 거리\n대상 건축물\n띄어야 할 거리\n가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축 하는 공장을 제외한다)\n･ 준공업지역 : 1.5m 이상\n･ 준공업지역 외의 지역 : 3m 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)\n･ 준공업지역 : 1.5m 이상\n･ 준공업지역 외의 지역 : 3m 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동･식물원을 제외한다) 및 종교시설\n･ 3m 이상\n라. 운수시설, 의료시설 중 종합병원 또는 운동시설의 용도에 쓰이는 바닥면적의 합계가 1,000제곱미터 이상인 건축물 및 16층 이상인 모든 건축물\n･ 3m 이상\n마. 공동주택\n･ 아파트 3m 이상\n･ 연립주택 2m 이상\n･ 다세대주택 1m 이상\n바. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원을 제외한다), 숙박시설(일반숙박시설에 한한다), 업무시설, 위락시설, 장례시설\n･ 1m 이상(한옥의 경우에는 처마선 0.5m\n이상, 외벽선 1.5m 이상)\n2. 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리\n대상 건축물\n띄어야 할 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n･ 1m 이상(한옥의 경우에는 처마선 1m\n이상, 외벽선 2m 이상)\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장 및 창고를 제외한다)\n･ 준공업지역 : 1m 이상\n･ 준공업지역 외의 지역 : 1.5m 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동･식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n･ 3m 이상\n라. 운수시설, 의료시설 중 종합병원 또는 운동시설의 용도에 쓰이는 바닥면적의 합계가 1,000제곱미터 이상인 건축물 및 16층 이상인 모든 건축물. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n･ 3m 이상\n마. 공동주택(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택을 제외한다)\n･ 아파트 6m 이상\n･ 연립주택 3m 이상\n･ 다세대주택 2m 이상\n바. 기타 건축물\n(1) 의료시설(정신병원･격리병원･요양병원에 한한다), 위험물저장 및 처리시설, 자동차관련시설(주차장･세차장 및 매매장을 제외 한다.), 장례시설\n(2) 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 숙박시설(일반숙박시설에 한한다), 업무시설, 위락시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n(3) 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 미만인 업무시설, 위락시설 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n(4) 그 밖의 모든 건축물(「건축법」제59조에 따라 맞벽 건축 적용 건축물은 제외한다)\n･ 3m 이상\n･ 2m 이상\n･ 1m 이상\n･ 0.5m 이상(한옥의 경우에는 처마선 0.5m 이상, 외벽선 1.5m 이상)',
})
