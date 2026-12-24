import {byIndustrialZone, defineSetbackRules} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 의성군 건축 조례 제28조, 별표 2. 2026-12-25 법제처 원문(2025-06-05 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 의성군',
  sourceTitle: '의성군 건축 조례',
  sourceArticle: '제28조, 별표 2',
  officialId: '2042787',
  promulgationNo: '2973',
  effectiveFrom: '2025-06-05',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2042787',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)',
      criteriaText: '- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m 이상',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 당해용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 창고 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)',
      criteriaText: '- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 당해용도로 사용되는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설\n(일반숙박시설은 제외한다), 문화 및 집회시설\n(전시장 및 동․식물원 제외), 종교시설',
      criteriaText: '- 3m 이상',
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
      facilityText: '라. 공동주택',
      criteriaText:
        '- 아파트 4m 이상\n(다만, 처마에서 3.5m이상)\n- 연립주택 2m 이상\n- 다세대주택 1m 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4', measuredFrom: '외벽선'},
        {uses: ['아파트'], distanceM: '3.5', measuredFrom: '처마선'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 당해 용도로\n사용되는 바닥면적의 합계가 1,000제곱미터\n이상인 업무시설, 위락시설, 운동시설, 의료시설',
      criteriaText: '- 3m이상',
      rules: [
        {
          uses: ['업무시설', '위락시설', '운동시설', '의료시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: '- 1m 이상',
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
      facilityText: '나. 공동주택\n(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '- 아파트 4m(다만, 처마에서 3.5m)\n- 연립주택 2m 이상\n- 다세대주택 1m 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
          measuredFrom: '외벽선',
        },
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3.5',
          measuredFrom: '처마선',
        },
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)',
      criteriaText: '- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m 이상',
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
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: '- 2m이상',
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
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 업무시설, 위락시설, 운동시설, 의료 시설',
      criteriaText: '- 2m 이상',
      rules: [
        {
          uses: ['업무시설', '위락시설', '운동시설', '의료시설'],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)',
      criteriaText: '- 준공업지역 : 1m이상\n- 준공업지역 외의 지역 : 2m이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
  ],
  sourceText:
    '제28조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로 부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다.\n【별표 2】 <개정 2015.07.10., 2017.04.03.>\n대지 안의 공지 기준(제28조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 당해용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)\n- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m 이상\n나. 당해용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 창고 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)\n- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m이상\n다. 당해용도로 사용되는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설\n(일반숙박시설은 제외한다), 문화 및 집회시설\n(전시장 및 동․식물원 제외), 종교시설\n- 3m 이상\n라. 공동주택\n- 아파트 4m 이상\n(다만, 처마에서 3.5m이상)\n- 연립주택 2m 이상\n- 다세대주택 1m 이상\n마. 다중이 이용하는 건축물로서 당해 용도로\n사용되는 바닥면적의 합계가 1,000제곱미터\n이상인 업무시설, 위락시설, 운동시설, 의료시설\n- 3m이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n(단, 2층 이하로서 높이가 8미터 이하인 부속용도의 건축물로 인근 대지 및 건축물 소유자의 동의를 득한 경우(단, 신축시 별동에 한함)는 제외한다)\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n- 1m 이상\n나. 공동주택\n(상업지역에서 건축하는 공동주택을 제외한다)\n- 아파트 4m(다만, 처마에서 3.5m)\n- 연립주택 2m 이상\n- 다세대주택 1m 이상\n다. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)\n- 준공업지역 : 2m 이상\n- 준공업지역 외의 지역 : 3m 이상\n라. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설(상업지역에서 건축하는 건축물을 제외한다)\n- 2m이상\n마. 다중이 이용하는 건축물로서 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 업무시설, 위락시설, 운동시설, 의료 시설\n- 2m 이상\n바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설 (전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)\n- 준공업지역 : 1m이상\n- 준공업지역 외의 지역 : 2m이상',
})
