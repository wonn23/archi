import {
  applies,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 고령군 건축 조례 제24조의2, 별표 2. 2026-12-25 법제처 원문(2023-12-31 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 고령군',
  sourceTitle: '고령군 건축 조례',
  sourceArticle: '제24조의2, 별표 2',
  officialId: '1901341',
  promulgationNo: '2487',
  effectiveFrom: '2023-12-31',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1901341',
  items: [
    {
      key: '제1호가목 1번째',
      boundary: '건축선',
      facilityText:
        '가.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다.) <개정 2016.12.20>\n준공업지역',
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
        '가.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다.) <개정 2016.12.20>\n준공업지역\n외의 지역',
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
        '나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준공업지역',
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
        '나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준공업지역\n외의 지역',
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
        '다.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 장례식장, 숙박시설(여관 및 여인숙을 제외한다),문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설. <개정 2016.12.20>\n모 든 지 역',
      criteriaText: '3.0미터 이상',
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
        {uses: ['장례식장'], minFloorAreaSqm: '1000', distanceM: '3'},
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 숙박시설 중 여관 및 여인숙\n모 든 지 역',
      criteriaText: '3.0미터 이상',
      rules: [
        {uses: ['운수시설'], minFloorAreaSqm: '1000', distanceM: '3'},
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText: '마.공동주택\n아 파 트',
      criteriaText: '3.0미터 이상',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마.공동주택\n연 립 주택',
      criteriaText: '2.0미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마.공동주택\n다세대주택',
      criteriaText: '2.0미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '2'}],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리 시설\n준공업지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          minFloorAreaSqm: '200',
          zones: ['준공업지역'],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText:
        '바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리 시설\n전용공업지역 및\n일반공업지역\n또는 『산업입지\n개발에 관한 법률』\n에 따른 산업단지\n를 제외한 지역',
      criteriaText: '2.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          minFloorAreaSqm: '200',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사.가～바 적용되는 건축물이외로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물\n주 거 지 역\n상 업 지 역',
      criteriaText: '1.5미터이상',
      rules: [
        {
          minFloorAreaSqm: '1000',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          isFallback: true,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가.전용주거 지역에 건축하는 건축물(공동주택을 제외한다)',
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
        '나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다.)＜개정 2016.12.20>\n준공업지역',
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
        '나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다.)＜개정 2016.12.20>\n준공업지역\n외의 지역',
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
        '다.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 장례식장, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설. <개정 2016.12.20>\n상업 지역\n외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '장례식장',
            '숙박시설',
            '문화 및 집회시설',
            '종교시설',
          ],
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
        '라.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 숙박시설 중 여관 및 여인숙\n상업 지역\n외의 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '마.공동주택(상업지역에서 건축하는 건축물을 제외한다)\n아 파 트',
      criteriaText: '3.0미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '마.공동주택(상업지역에서 건축하는 건축물을 제외한다)\n연 립 주택',
      criteriaText: '1.5미터 이상',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '마.공동주택(상업지역에서 건축하는 건축물을 제외한다)\n다세대주택',
      criteriaText: '1.0미터 이상',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설\n준공업지역',
      criteriaText: '1.0미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          minFloorAreaSqm: '200',
          zones: ['준공업지역'],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설\n전용공업지역 및\n일반공업지역\n또는 『산업입지\n개발에 관한 법률』\n에 따른 산업단지\n를 제외한 지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          minFloorAreaSqm: '200',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
  ],
  sourceText:
    '제24조의2(대지안의 공지) 법 제58조 및 영제80조의2에 따라 건축물을 건축하거나 용도변경을 할 경우 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 할 거리의 기준은 별표 2와 같다.[본조신설 2006.11.16]<개정 2010.12. 17>\n【별표 2】<신설 2006.11.16>, <개정 2016.12.20>\n대지안의 공지기준 (제24조의2 관련)\n1. 건축선으로부터 건축물까지 띄어야 할 거리\n대 상 건 축 물\n구 분\n건축물의 각 부분\n으로부터 띄어야\n할 거리\n가.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장은 제외한다.) <개정 2016.12.20>\n준공업지역\n1.5미터 이상\n준공업지역\n외의 지역\n3.0미터 이상\n나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준공업지역\n1.5미터 이상\n준공업지역\n외의 지역\n3.0미터 이상\n다.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 장례식장, 숙박시설(여관 및 여인숙을 제외한다),문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설. <개정 2016.12.20>\n모 든 지 역\n3.0미터 이상\n라.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 숙박시설 중 여관 및 여인숙\n모 든 지 역\n3.0미터 이상\n마.공동주택\n아 파 트\n3.0미터 이상\n연 립 주택\n2.0미터 이상\n다세대주택\n2.0미터 이상\n바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리 시설\n준공업지역\n1.0미터 이상\n전용공업지역 및\n일반공업지역\n또는 『산업입지\n개발에 관한 법률』\n에 따른 산업단지\n를 제외한 지역\n2.0미터 이상\n사.가～바 적용되는 건축물이외로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물\n주 거 지 역\n상 업 지 역\n1.5미터이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 할 거리\n대 상 건 축 물\n구 분\n건축물의 각부분\n으로부터 인접\n대지 경계선까지\n직각방향의 수평\n거리\n가.전용주거 지역에 건축하는 건축물(공동주택을 제외한다)\n1.0미터 이상\n나.해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 『산업입지 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다.)＜개정 2016.12.20>\n준공업지역\n1.0미터 이상\n준공업지역\n외의 지역\n1.5미터 이상\n다.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 장례식장, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설. <개정 2016.12.20>\n상업 지역\n외의 지역\n1.5미터 이상\n라.해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 숙박시설 중 여관 및 여인숙\n상업 지역\n외의 지역\n1.5미터 이상\n마.공동주택(상업지역에서 건축하는 건축물을 제외한다)\n아 파 트\n3.0미터 이상\n연 립 주택\n1.5미터 이상\n다세대주택\n1.0미터 이상\n바.해당 용도에 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설\n준공업지역\n1.0미터 이상\n전용공업지역 및\n일반공업지역\n또는 『산업입지\n개발에 관한 법률』\n에 따른 산업단지\n를 제외한 지역\n1.5미터 이상\n(1) 제1호 가목 및 제2호 나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년7월1일부터 2015년6월30일까지 및 2016년7월1일부터2019년6월30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대하여는 건축기준을 2분의 1로 완화하여 적용한다. <신설 2016.12.20>\n(2) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 100분의80으로 완화하여 적용한다. <신설 2016.12.20>',
})
