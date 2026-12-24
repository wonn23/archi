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

/** 부여군 건축 조례 제30조, 별표 3. 2026-12-25 법제처 원문(2026-11-04 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 부여군',
  sourceTitle: '부여군 건축 조례',
  sourceArticle: '제30조, 별표 3',
  officialId: '2182449',
  promulgationNo: '3164',
  effectiveFrom: '2026-11-04',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2182449',
  items: [
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '1미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: '-준공업지역: 1.5미터\n-준공업지역 외의 지역 : 3미터',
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
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: '-준공업지역: 1미터\n-준공업지역 외의 지역: 1.5미터',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: '-준공업지역: 1.5미터\n-준공업지역 외의 지역: 3미터',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다),문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '3미터',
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
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다),문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '1.5미터\n(상업지역 제외)',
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
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 운수시설, 의료시설 중 종합병원',
      criteriaText: '3미터',
      rules: [{uses: ['운수시설', '종합병원'], distanceM: '3'}],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 운수시설, 의료시설 중 종합병원',
      criteriaText: '1.5미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호바목(1)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제2호바목(1)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n상업지역 제외\n(1) 아파트',
      criteriaText: '3미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제1호바목(2)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제2호바목(2)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n상업지역 제외\n(2) 연립주택',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제1호바목(3)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제2호바목(3)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n상업지역 제외\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제1호사목(1)',
      boundary: '건축선',
      facilityText:
        '사. 기타 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장· 및 처리시설,',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제2호사목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 기타 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장· 및 처리시설,',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제1호사목(2)',
      boundary: '건축선',
      facilityText:
        '사. 기타 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 동물 및 식물관련시설 중 도축장 도계장․축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다) 분뇨 및 쓰레기처리시설, 묘지관련시설',
      criteriaText: '3미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'},
      ],
    },
    {
      key: '제2호사목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 기타 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 동물 및 식물관련시설 중 도축장 도계장․축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다) 분뇨 및 쓰레기처리시설, 묘지관련시설',
      criteriaText: '3미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'},
      ],
    },
  ],
  sourceText:
    '제30조(대지 안의 공지 기준)\n① 법 제58조 및 영 제80조의2에 따라 건축선 또는 인접대지선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다. <개정 2008.12.31,2016.12.23>\n② 제1항에 불구하고 법 제59조에 따라 맞벽건축 또는 연결 복도를 설치하는 부분에 대하여는 이를 적용하지 아니한다. <개정 2008.12.31>\n[별표 3] 대지 안의 공지 기준(제30조제1항 관련)\n대상 건축물\n1. 건축선으로부터 건축물까지\n띄어야 하는 거리\n2. 인접대지경계선\n으로부터 건축물까지\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n1미터\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n-준공업지역: 1.5미터\n-준공업지역 외의 지역 : 3미터\n-준공업지역: 1미터\n-준공업지역 외의 지역: 1.5미터\n다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n-준공업지역: 1.5미터\n-준공업지역 외의 지역: 3미터\n라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다),문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n3미터\n1.5미터\n(상업지역 제외)\n마. 운수시설, 의료시설 중 종합병원\n3미터\n1.5미터\n(상업지역 제외)\n바. 공동주택\n상업지역 제외\n(1) 아파트\n3미터\n3미터\n(2) 연립주택\n2미터\n1.5미터\n(3) 다세대주택\n1미터\n1미터\n사. 기타 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장· 및 처리시설,\n2미터\n2미터\n(2) 동물 및 식물관련시설 중 도축장 도계장․축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다) 분뇨 및 쓰레기처리시설, 묘지관련시설\n3미터\n3미터\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 건축조례로 정하는 바에 따라 2분의 1로 완화하여 적용한다.\n4) 사목 제1호 및 제2호에 해당하는 축사 건축물 중 무허가 축사 양성화 대상은 2018.3.24까지 0.5미터로 완화하여 적용한다.',
})
