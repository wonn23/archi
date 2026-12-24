import {
  applies,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 함양군 건축 조례 제36조, 별표 2. 2026-12-25 법제처 원문(2024-04-17 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 함양군',
  sourceTitle: '함양군 건축 조례',
  sourceArticle: '제36조, 별표 2',
  officialId: '1921639',
  promulgationNo: '2721',
  effectiveFrom: '2024-04-17',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1921639',
  items: [
    {
      key: '제1호가목 1번째',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역:\n1.5미터 이상',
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
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역 외의\n지역: 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: 'ㆍ준공업지역:\n1.5미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: 'ㆍ준공업지역 외의\n지역: 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '한방병원')],
          distanceM: '3',
        },
        {
          uses: ['위락시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '주점영업')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText: 'ㆍ아파트:\n3미터 이상',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText: 'ㆍ연립주택:\n2미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText: 'ㆍ다세대주택:\n1미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: 'ㆍ1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역:\n1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역 외의\n지역: 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '한방병원')],
          distanceM: '1.5',
        },
        {
          uses: ['위락시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '주점영업')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText: 'ㆍ아파트:\n3미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText: 'ㆍ연립주택:\n2미터 이상',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText: 'ㆍ다세대주택:\n1미터 이상',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 상기 이외의 건축물(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
      ],
    },
  ],
  sourceText:
    '제36조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 띄어야 하는 거리는 별표 2와 같다. 다만, 부속용도(경비실 및 수위실에 한한다)로서 10제곱미터의 이하의 건축물은 이를 적용하지 아니한다. <단서 조항 신설 2016. 12. 23.>\n[별표 2] <개정 2016. 12. 23.>\n대지안의 공지 기준(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n(복합용도일 경우 강화기준으로 적용하며 지구단위계획 수립지역 내에는 지구단위계획에 따른다.)\n대상 건축물\n위임 범위\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역:\n1.5미터 이상\nㆍ준공업지역 외의\n지역: 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ준공업지역:\n1.5미터 이상\nㆍ준공업지역 외의\n지역: 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트:\n3미터 이상\nㆍ연립주택:\n2미터 이상\nㆍ다세대주택:\n1미터 이상\n바. < 삭 제 >\nㆍ < 삭 제 >\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n(복합용도일 경우 강화기준으로 적용하며 지구단위계획 수립지역 내에는 지구단위계획에 따른다.)\n※ 비고\n대상 건축물\n위임 범위\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역:\n1미터 이상\nㆍ준공업지역 외의\n지역: 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)\nㆍ1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\nㆍ아파트:\n3미터 이상\nㆍ연립주택:\n2미터 이상\nㆍ다세대주택:\n1미터 이상\n바. 상기 이외의 건축물(상업지역에서 건축하는 건축물을 제외한다)\nㆍ0.5미터 이상\n1. 대지와 다른 대지사이에 공원․도로․철도․하천․광장․공공공지․녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 인접대지경계선으로 본다.\n2. 건축물의 각 부분이라 함은 노대, 계단 및 처마 등 이와 유사한 구조를 포함한다.\n3 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대하여는 주된 용도에 적용되는 대지의 공지 기준 범위의 2분의 1을 완화하여 적용한다. 다만 최소 0.5미터 이상은 띄어야 한다.',
})
