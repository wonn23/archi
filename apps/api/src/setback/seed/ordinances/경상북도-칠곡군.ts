import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 칠곡군 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2026-02-13 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 칠곡군',
  sourceTitle: '칠곡군 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2110129',
  promulgationNo: '2846',
  effectiveFrom: '2026-02-13',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2110129',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역이외지역 : 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가\n500제곱미터 이상인 창고(전용공업지\n역 및 일반공업지역 또는 「산업입지\n및 개발에 관한 법률」에 의한 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역이외지역 : 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설',
      criteriaText: '- 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장 및 운전․정비학원을 제외한다), 의료시설(종합병원에 한정한다), 장례시설, 운동시설',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '장례식장', '운동시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아파트 4미터 이상\n- 연립 2미터 이상\n- 다세대주택 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공\n동주택을 제외한다)',
      criteriaText: '- 1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1미터 이상\n- 준공업지역이외지역 : 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설',
      criteriaText: '- 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해용도로 사용되는 1,000제곱미터 이상인 의료시설(종합병원에 한정한다), 장례시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '- 1.5미터 이상',
      rules: [
        {
          uses: ['종합병원', '장례식장'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동 주택은 제외한다)',
      criteriaText:
        '- 아파트 4미터 이상\n- 연립 1.5미터 이상\n- 다세대주택 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 가목부터 마목까지의 규정에 해당하지\n않는 용도의 건축물',
      criteriaText:
        '- 0.5미터 이상\n(한옥의 경우에는 처마선 0.5미터\n이상, 외벽선 1.5미터 이상)',
      rules: [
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
    '제32조(대지안의 공지) 법 제58조 및 영 제80조의2의 규정에 따라 건축선 및 인접대지경계선(대지와 대지 사이에 공원, 철도, 하천, 공공공지, 녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n【별표 3】\n대지안의 공지 기준(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역이외지역 : 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가\n500제곱미터 이상인 창고(전용공업지\n역 및 일반공업지역 또는 「산업입지\n및 개발에 관한 법률」에 의한 산업단지에서 건축하는 창고는 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역이외지역 : 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설\n- 3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장 및 운전․정비학원을 제외한다), 의료시설(종합병원에 한정한다), 장례시설, 운동시설\n- 3미터 이상\n마. 공동주택\n- 아파트 4미터 이상\n- 연립 2미터 이상\n- 다세대주택 1미터 이상\n바. 〈삭제 2014.11.〉\n- 〈삭제 2014.11.〉\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공\n동주택을 제외한다)\n- 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)\n- 준공업지역 : 1미터 이상\n- 준공업지역이외지역 : 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설\n- 1.5미터 이상\n라. 다중이 이용하는 건축물로서 당해용도로 사용되는 1,000제곱미터 이상인 의료시설(종합병원에 한정한다), 장례시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n- 1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동 주택은 제외한다)\n- 아파트 4미터 이상\n- 연립 1.5미터 이상\n- 다세대주택 1미터 이상\n바. 가목부터 마목까지의 규정에 해당하지\n않는 용도의 건축물\n- 0.5미터 이상\n(한옥의 경우에는 처마선 0.5미터\n이상, 외벽선 1.5미터 이상)\n비고 : 건축물의 각 부분(노대, 계단, 처마끝을 포함한다)까지 띄어야 하는 거리란 건축물의 각 부분에서 건축선 및 인접대지경계선까지의 직각방향의 수평거리를 의미한다.',
})
