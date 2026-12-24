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

/** 임실군 건축 조례 제27조, 별표 3. 2026-12-25 법제처 원문(2024-12-31 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 임실군',
  sourceTitle: '임실군 건축 조례',
  sourceArticle: '제27조, 별표 3',
  officialId: '2006069',
  promulgationNo: '2814',
  effectiveFrom: '2024-12-31',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2006069',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산 업입지 및 개발에 관한 법률」에 따른 산업단지에 서 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산 업입지 및 개발에 관한 법률」 에 따른 산업단지에 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외 한다), 문화 및 집회시설(전시장 및 동․식물원 제외 한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥 면적의 합계가 1,000제곱미터 이상인 운수시설, 의료 시설, 교육연구시설중 학교 및 학원, 노유자시설, 운동시설, 업무시설, 위락시설, 자동차관련시설, 관광휴게시설, 장례식장',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학교',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트 : 3미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터\n이상',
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
        '바. 그 밖의 용도로 쓰는 바닥면적 합계가 1,000제곱\n미터 이상 건축물',
      criteriaText:
        'ㆍ1미터 이상\n(한옥의 경우에는 처 마선 1미터이상, 외 벽선 1.5미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'},
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '1',
        },
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        'ㆍ1미터 이상\n(단 한옥의 경우 처마\n선 0.5미터 이상, 외벽 선 1미터이상)',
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
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1미터 이상\nㆍ준공업지역외의 지역 :\n1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제 외한다), 문화 및 집회시설(전시장 및 동․식물원 을 제외한다), 종교시설.',
      criteriaText: 'ㆍ1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다.)로서 해당 용도로 쓰는 바닥 면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 교육연구시설중 학교 및 학원, 노유 자시설, 운동시설, 업무시설, 위락시설, 자동차관 련시설, 관광휴게시설, 장례식장.',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학교',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택 (상업지역에 건축하는 공동주택은 제 외한다.)',
      criteriaText:
        'ㆍ아 파 트 : 3미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 다중주택 및 다가구주택(5가구 이하 제외)',
      criteriaText:
        'ㆍ1미터 이상\n(한옥의 경우에는 처마 선 0.5미터 이상, 외벽 선 1미터 이상)',
      rules: [
        {uses: ['다중주택'], distanceM: '1'},
        {
          uses: ['다가구주택'],
          conditions: [excludes('기타', '5가구 이하')],
          distanceM: '1',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제27조(대지 안의 공지) 법 제58조 및 영 제80조의2의 규정에 의하여 건축물을 건축하거나 용도변경을 하는 경우에 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3에서 정하는 바에 의한다.<개정 2011.03.31>\n【별표 3】<개정 2014.12.31>\n대지 안의 공지 기준\n(제27조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산 업입지 및 개발에 관한 법률」에 따른 산업단지에 서 건축하는 공장은 제외한다)\nㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산 업입지 및 개발에 관한 법률」 에 따른 산업단지에 건축하는 창고를 제외한다)\nㆍ준공업지역 :\n1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외 한다), 문화 및 집회시설(전시장 및 동․식물원 제외 한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥 면적의 합계가 1,000제곱미터 이상인 운수시설, 의료 시설, 교육연구시설중 학교 및 학원, 노유자시설, 운동시설, 업무시설, 위락시설, 자동차관련시설, 관광휴게시설, 장례식장\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트 : 3미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터\n이상\n바. 그 밖의 용도로 쓰는 바닥면적 합계가 1,000제곱\n미터 이상 건축물\nㆍ1미터 이상\n(한옥의 경우에는 처 마선 1미터이상, 외 벽선 1.5미터 이상)\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터 이상\n(단 한옥의 경우 처마\n선 0.5미터 이상, 외벽 선 1미터이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\nㆍ준공업지역 : 1미터 이상\nㆍ준공업지역외의 지역 :\n1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제 외한다), 문화 및 집회시설(전시장 및 동․식물원 을 제외한다), 종교시설.\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다.)로서 해당 용도로 쓰는 바닥 면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 교육연구시설중 학교 및 학원, 노유 자시설, 운동시설, 업무시설, 위락시설, 자동차관 련시설, 관광휴게시설, 장례식장.\nㆍ1.5미터 이상\n마. 공동주택 (상업지역에 건축하는 공동주택은 제 외한다.)\nㆍ아 파 트 : 3미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상\n바. 다중주택 및 다가구주택(5가구 이하 제외)\nㆍ1미터 이상\n(한옥의 경우에는 처마 선 0.5미터 이상, 외벽 선 1미터 이상)',
})
