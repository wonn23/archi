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

/** 청양군 건축 조례 제35조, 별표 3. 2026-12-25 법제처 원문(2026-12-15 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 청양군',
  sourceTitle: '청양군 건축 조례',
  sourceArticle: '제35조, 별표 3',
  officialId: '2194795',
  promulgationNo: '3019',
  effectiveFrom: '2026-12-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194795',
  items: [
    {
      key: '제1호가목(1)',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지에서 건축하는 공 장을 제외한다)\n(1) 준공업지역',
      criteriaText: '1.5미터',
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
      key: '제1호가목(2)',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지에서 건축하는 공 장을 제외한다)\n(2) 준공업지역 외의 지역',
      criteriaText: '3미터',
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
      key: '제1호나목(1)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고 ( 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지 에서 건축하는 창고를 제외한다)\n(1) 준공업지역',
      criteriaText: '1.5미터',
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
      key: '제1호나목(2)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고 ( 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지 에서 건축하는 창고를 제외한다)\n(2) 준공업지역 외의 지역',
      criteriaText: '3미터',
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
        '다. 그 해당 용도로 사용되는 바닥면적의 합 계가 1천제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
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
      key: '제1호라목(1)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서\n(1) 문화 및 집회시설 (전시장 및 동․식물 원에 한한다), 운수시설',
      criteriaText: '3미터',
      rules: [{uses: ['전시장', '동식물원', '운수시설'], distanceM: '3'}],
    },
    {
      key: '제1호라목(2)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '3미터',
      rules: [{uses: ['종합병원'], distanceM: '3'}],
    },
    {
      key: '제1호마목(1)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목(2)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목(3)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호바목(1)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(1) 단독주택 중 다가구․다중주택',
      criteriaText: '1미터\n(한옥의 경우에는 처마선 0.5미터, 외벽선 1미터)',
      rules: [
        {uses: ['다가구주택', '다중주택'], distanceM: '1'},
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
    {
      key: '제1호바목(2)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(2) 노유자시설 및 숙박시설 중 여관',
      criteriaText: '2미터\n(한옥의 경우에는 처마선 1미터, 외벽선 2미터)',
      rules: [
        {uses: ['노유자시설'], distanceM: '2'},
        {
          uses: ['일반숙박시설'],
          conditions: [applies('기타', '여관')],
          distanceM: '2',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제1호바목(3)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(3) 위험물저장 및 처리시설',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제1호바목(4)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(4) 동물 및 식물관련시설 중 축사·도축장 · 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 1미터 이상으로 한다.)',
      criteriaText:
        '(4) 동물 및 식물관련시설 중 축사·도축장 · 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 1미터 이상으로 한다.)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 적법화 대상 건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n․ 연면적 330제곱미터 이상',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '330',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '330', distanceM: '3'},
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n․ 연면적 330제곱미터 미만',
      criteriaText: '2미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '330',
          conditions: [applies('기타', '축사')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '330', distanceM: '2'},
      ],
    },
    {
      key: '제1호바목(5)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(5) 분뇨및 쓰레기 처리시설',
      criteriaText: '3미터',
      rules: [{uses: ['자원순환 관련 시설'], distanceM: '3'}],
    },
    {
      key: '제1호바목(6)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(6) 묘지관련시설 및 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['묘지 관련 시설', '장례식장'], distanceM: '3'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText:
        '가. 전용주거지역에서 건축하는 건축물 (공동주택을 제외한다)',
      criteriaText:
        '2미터\n(한옥의 경우에는 처마선 1미터, 외벽선2미터,\n단독주택은 1미터)',
      rules: [
        {
          excludedUses: ['공동주택', '단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호나목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n(1) 준공업지역',
      criteriaText: '1미터',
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
      key: '제2호나목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n(2) 준공업지역 외의 지역',
      criteriaText: '3미터',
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
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가\n1천제곱미터 이상인 판매시설, 숙박시설(여\n관 및 여인숙을 제외한다), 문화 및 집회시설\n(전시장 및 동․식물원을 제외 한다) 및 종\n교시설 단, 상업지역은 제외 한다.',
      criteriaText: '1.5미터',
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
      key: '제2호라목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물 중 (상업지역에서\n건축하는 건축물은 제외한다)\n(1) 문화 및 집회시설(전시장 및 동․식물원에\n한한다), 운수시설',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['전시장', '동식물원', '운수시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물 중 (상업지역에서\n건축하는 건축물은 제외한다)\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['종합병원'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택 (상업지역에서 건축하는 건축물은 제외한다)\n(1) 아파트',
      criteriaText: '3미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택 (상업지역에서 건축하는 건축물은 제외한다)\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호마목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택 (상업지역에서 건축하는 건축물은 제외한다)\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(1) 단독주택 중 다가구,다중주택',
      criteriaText: '1미터\n(한옥의 경우에는처마선 0.5미터, 외벽선 1미터)',
      rules: [
        {uses: ['다가구주택', '다중주택'], distanceM: '1'},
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
    {
      key: '제2호바목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(2) 노유자시설 및 숙박시설 중 여관',
      criteriaText: '1미터',
      rules: [
        {uses: ['노유자시설'], distanceM: '1'},
        {
          uses: ['일반숙박시설'],
          conditions: [applies('기타', '여관')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호바목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(3) 위험물저장 및 처리시설',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제2호바목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(4) 동물 및 식물관련시설 중 축사 ․ 도축장 ․ 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 0.5미터 이상으로 한다.)',
      criteriaText:
        '(4) 동물 및 식물관련시설 중 축사 ․ 도축장 ․ 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 0.5미터 이상으로 한다.)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 적법화 대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n․ 연면적 330제곱미터 이상',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '330',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '330', distanceM: '3'},
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n․ 연면적 330제곱미터 미만',
      criteriaText: '2미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '330',
          conditions: [applies('기타', '축사')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '330', distanceM: '2'},
      ],
    },
    {
      key: '제2호바목(5)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(5) 분뇨 및 쓰레기처리시설',
      criteriaText: '3미터',
      rules: [{uses: ['자원순환 관련 시설'], distanceM: '3'}],
    },
    {
      key: '제2호바목(6)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n(6) 묘지관련시설 및 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['묘지 관련 시설', '장례식장'], distanceM: '3'}],
    },
  ],
  sourceText:
    '제35조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에 불구하고 법 제59조에 따라 맞벽건축 또는 연결 복도를 설치하는 부분에 대해서는 이를 적용하지 않는다.<개정 2017.12.15., 2019.07.18.>\n[별표 3] <개정 2017.4.18.>\n대지안의 공지 (제35조 관련)\n1. 건축선으로 부터 건축물까지 띄어야 하는 거리\n대상 건축물\n조례로 정하는 건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지에서 건축하는 공 장을 제외한다)\n(1) 준공업지역\n1.5미터\n(2) 준공업지역 외의 지역\n3미터\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고 ( 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관 한 법률｣에 따른 산업단지 에서 건축하는 창고를 제외한다)\n(1) 준공업지역\n1.5미터\n(2) 준공업지역 외의 지역\n3미터\n다. 그 해당 용도로 사용되는 바닥면적의 합 계가 1천제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n3미터\n라. 다중이 이용하는 건축물로서\n(1) 문화 및 집회시설 (전시장 및 동․식물 원에 한한다), 운수시설\n3미터\n(2) 의료시설(종합병원에 한한다)\n3미터\n마. 공동주택\n(1) 아파트\n3미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축조례로 정하는 건축물\n(1) 단독주택 중 다가구․다중주택\n1미터\n(한옥의 경우에는 처마선 0.5미터, 외벽선 1미터)\n(2) 노유자시설 및 숙박시설 중 여관\n2미터\n(한옥의 경우에는 처마선 1미터, 외벽선 2미터)\n(3) 위험물저장 및 처리시설\n2미터\n(4) 동물 및 식물관련시설 중 축사·도축장 · 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 1미터 이상으로 한다.)\n․ 연면적 330제곱미터 이상\n3미터\n․ 연면적 330제곱미터 미만\n2미터\n(5) 분뇨및 쓰레기 처리시설\n3미터\n(6) 묘지관련시설 및 장례식장\n3미터\n2. 인접대지경계선으로 부터 건축물까지 띄어야 하는 거리\n대상 건축물\n인접대지경계선으로부터\n건축물까지 띄어야 하는\n거리\n가. 전용주거지역에서 건축하는 건축물 (공동주택을 제외한다)\n2미터\n(한옥의 경우에는 처마선 1미터, 외벽선2미터,\n단독주택은 1미터)\n나. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n(1) 준공업지역\n1미터\n(2) 준공업지역 외의 지역\n3미터\n다. 해당 용도로 사용되는 바닥면적의 합계가\n1천제곱미터 이상인 판매시설, 숙박시설(여\n관 및 여인숙을 제외한다), 문화 및 집회시설\n(전시장 및 동․식물원을 제외 한다) 및 종\n교시설 단, 상업지역은 제외 한다.\n1.5미터\n라. 다중이 이용하는 건축물 중 (상업지역에서\n건축하는 건축물은 제외한다)\n(1) 문화 및 집회시설(전시장 및 동․식물원에\n한한다), 운수시설\n1.5미터\n(2) 의료시설(종합병원에 한한다)\n1.5미터\n마. 공동주택 (상업지역에서 건축하는 건축물은 제외한다)\n(1) 아파트\n3미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축조례로 정하는 건축물\n(1) 단독주택 중 다가구,다중주택\n1미터\n(한옥의 경우에는처마선 0.5미터, 외벽선 1미터)\n(2) 노유자시설 및 숙박시설 중 여관\n1미터\n(3) 위험물저장 및 처리시설\n2미터\n(4) 동물 및 식물관련시설 중 축사 ․ 도축장 ․ 도계장\n(단, 가축분뇨의 관리 및 이용에 관한법률[법률제12516호, 2014.3.24.일부개정]부칙 제9조의 규정에 따른 무허가축사 적법화대상 건축물의 경우에는 0.5미터 이상으로 한다.)\n․ 연면적 330제곱미터 이상\n3미터\n․ 연면적 330제곱미터 미만\n2미터\n(5) 분뇨 및 쓰레기처리시설\n3미터\n(6) 묘지관련시설 및 장례식장\n3미터\n※ 비고\n1. 대지와 다른 대지사이에 공원․도로․철도․하천․광장․공공공지․녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 인접대지경계선으로 본다.\n2. 건축물의 각 부분이라 함은 노대, 계단 및 처마 등 이와 유사한 구조를 포함한다.\n3. 1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 1미터로 한다.\n(다만, 주건축물과 1미터이상 이격하여 축조한 별동의 건축물에 한함.)',
})
