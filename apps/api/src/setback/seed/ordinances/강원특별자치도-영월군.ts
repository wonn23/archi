import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 영월군 건축 조례 제35조, 별표 4. 2026-12-25 법제처 원문(2026-10-08 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 영월군',
  sourceTitle: '영월군 건축 조례',
  sourceArticle: '제35조, 별표 4',
  officialId: '2177315',
  promulgationNo: '3092',
  effectiveFrom: '2026-10-08',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2177315',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: 'ㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)',
      criteriaText: 'ㆍ 준공업지역 :1.5미터\nㆍ 준공업지역 외의 지역 : 3미터',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 3미터',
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
        '라. 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설',
      criteriaText: 'ㆍ 3미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          conditions: [floorsFrom(6)],
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['종합병원', '일반업무시설', '위락시설'],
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
        'ㆍ 아파트 : 4미터\nㆍ 연립주택 :3미터\nㆍ 다세대주택 : 1미터',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: 'ㆍ1미터(한옥의 경우에는 처마선 : 0.5미터, 외벽선 : 1미터)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: 'ㆍ 준공업지역 : 1미터\nㆍ 준공업지역 외의 지역 : 1.5미터',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 1.5미터',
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
        '라. 상업지역이 아닌 지역에 건축하는 건축물로서 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설',
      criteriaText: 'ㆍ 2미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(6)],
          distanceM: '2',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        },
        {
          uses: ['종합병원', '일반업무시설', '위락시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)',
      criteriaText:
        'ㆍ 아파트 : 4미터\nㆍ 연립주택 : 3미터\nㆍ 다세대주택 : 1미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText: 'ㆍ 0.5미터',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제35조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n[별표 4]\n대지의 공지 기준 (제35조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\nㆍ 준공업지역 :1.5미터\nㆍ 준공업지역 외의 지역 : 3미터\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 3미터\n라. 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설\nㆍ 3미터\n마. 공동주택\nㆍ 아파트 : 4미터\nㆍ 연립주택 :3미터\nㆍ 다세대주택 : 1미터\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터(한옥의 경우에는 처마선 : 0.5미터, 외벽선 : 1미터)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1미터\nㆍ 준공업지역 외의 지역 : 1.5미터\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 1.5미터\n라. 상업지역이 아닌 지역에 건축하는 건축물로서 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설\nㆍ 2미터\n마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)\nㆍ 아파트 : 4미터\nㆍ 연립주택 : 3미터\nㆍ 다세대주택 : 1미터\n바. 그 밖에 건축물\nㆍ 0.5미터\n비고 : 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대하여는 주된 용도에 적용되는 대지의 공지기준 범위의 2분의1로 완화하여 적용한다.',
})
