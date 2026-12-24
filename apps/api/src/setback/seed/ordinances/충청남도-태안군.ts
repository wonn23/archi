import {
  applies,
  defineSetbackRules,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 태안군 건축 조례 제38조, 별표 3. 2026-12-25 법제처 원문(2026-02-27 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 태안군',
  sourceTitle: '태안군 건축 조례',
  sourceArticle: '제38조, 별표 3',
  officialId: '2113309',
  promulgationNo: '1962',
  effectiveFrom: '2026-02-27',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2113309',
  items: [
    {
      key: '제1호가목(1)',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장\n을 제외한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호가목(2)',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장\n을 제외한다.\n(2) 공업지역 중 준공업 지역',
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
      key: '제1호가목(3)',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장\n을 제외한다.\n(3) (1) 및 (2)외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목(1)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 창고\n를 제외한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호나목(2)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 창고\n를 제외한다.\n(2) 공업지역 및 준공업 지역',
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
      key: '제1호나목(3)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 창고\n를 제외한다.\n(3) (1) 및 (2)외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목(1)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동․\n식물원에 한한다), 운수시설',
      criteriaText: '3미터',
      rules: [{uses: ['전시장', '동식물원', '운수시설'], distanceM: '3'}],
    },
    {
      key: '제1호라목(2)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다.\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '3미터',
      rules: [{uses: ['종합병원'], distanceM: '3'}],
    },
    {
      key: '제1호마목(1)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바\n에 따른다.\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목(2)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바\n에 따른다.\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목(3)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바\n에 따른다.\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하\n는 바에 따른다.\n(1) 단독주택 중 다가구주택․다중주택\n(2) 숙박시설(다목에 해당하지 않는 숙박시설)\n(3) 위험물저장 및 처리시설, 분뇨 및\n쓰레기처리시설, 묘지관련시설, 동물\n및 식물관련시설중 축사(양잠,양봉,\n양어시설 및 부화장은 제외한다.),\n가축시설, 도축장, 도계장\n※ 가축분뇨의 관리 및 이용에 관한 법률[법률 제12516호, 2014.3.24.,일부개정] 부칙 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우',
      criteriaText: '1미터\n1미터\n3미터\n0.5미터',
      rules: [
        {uses: ['다가구주택', '다중주택'], distanceM: '1'},
        {uses: ['일반숙박시설', '생활숙박시설'], distanceM: '1'},
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설'],
          maxFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
            '도축장',
            '도계장',
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies(
              '기타',
              '축사(양잠·양봉·양어시설·부화장 제외) 또는 가축시설',
            ),
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역\n(공동주택을 제외한다)',
      criteriaText: '3미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호나목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바 에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 공장\n을 제외 한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호나목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바 에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 공장\n을 제외 한다.\n(2) 공업지역 중 준공업 지역',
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
      key: '제2호나목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바 에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 공장\n을 제외 한다.\n(3) (1) 및 (2)외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계\n1,000제곱미터 이상인 판매시설, 숙박시설(일반 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설 다만, 상업지역에서 건축하는 건축물을 제외 한다.',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다. 다만,\n상업지역은 제외한다.\n(1) 문화 및 집회시설(전시장 및\n동․식물원에 한한다), 운수시설',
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
        '라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다. 다만,\n상업지역은 제외한다.\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['종합병원'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는\n바에 따른다. 다만, 상업지역은\n제외한다.\n(1) 아파트',
      criteriaText: '3미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호마목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는\n바에 따른다. 다만, 상업지역은\n제외한다.\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호마목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는\n바에 따른다. 다만, 상업지역은\n제외한다.\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서\n정하는 바에 따른다.\n(1) 단독주택 중 다가구주택 ․ 다중주택\n(2) 숙박시설(다목에 해당하지 않는 숙박시설)\n(3) 위험물저장 및 처리시설, 분뇨 및\n쓰레기처리시설, 묘지관련시설, 동물\n및 식물관련시설 중 축사(양잠,양봉,\n양어시설 및 부화장은 제외한다.),\n가축시설, 도축장, 도계장\n※ 가축분뇨의 관리 및 이용에 관한 법률[법률 제12516호, 2014.3.24.,일부개정] 부칙 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우',
      criteriaText: '1미터\n1미터\n3미터\n0.5미터',
      rules: [
        {uses: ['다가구주택', '다중주택'], distanceM: '1'},
        {uses: ['일반숙박시설', '생활숙박시설'], distanceM: '1'},
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설'],
          maxFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
            '도축장',
            '도계장',
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies(
              '기타',
              '축사(양잠·양봉·양어시설·부화장 제외) 또는 가축시설',
            ),
          ],
          distanceM: '3',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
  ],
  sourceText:
    '제38조(대지 안의 공지) <개정 2016.11.8.>\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에도 불구하고 법 제59조에 따라 맞벽 건축 또는 연결복도를 설치하는 부분은 이를 적용하지 아니한다.\n[별표 3]\n대지안의 공지(제38조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축선으로부터 건축물까지\n띄어야 하는 거리\n주용도\n부속용도\n가. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장\n을 제외한다.\n(1) 주거지역\n6미터\n3미터\n(2) 공업지역 중 준공업 지역\n1.5미터\n1미터\n(3) (1) 및 (2)외의 지역\n3미터\n1.5미터\n나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고의\n경우 다음에서 정하는 바에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 창고\n를 제외한다.\n(1) 주거지역\n6미터\n3미터\n(2) 공업지역 및 준공업 지역\n1.5미터\n1미터\n(3) (1) 및 (2)외의 지역\n3미터\n1.5미터\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n3미터\n1.5미터\n라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동․\n식물원에 한한다), 운수시설\n3미터\n1.5미터\n(2) 의료시설(종합병원에 한한다)\n3미터\n1.5미터\n마. 공동주택의 경우 다음에서 정하는 바\n에 따른다.\n(1) 아파트\n3미터\n1.5미터\n(2) 연립주택\n2미터\n1미터\n(3) 다세대주택\n1미터\n0.5미터\n바. 그 밖에 건축물의 경우 다음에서 정하\n는 바에 따른다.\n(1) 단독주택 중 다가구주택․다중주택\n(2) 숙박시설(다목에 해당하지 않는 숙박시설)\n(3) 위험물저장 및 처리시설, 분뇨 및\n쓰레기처리시설, 묘지관련시설, 동물\n및 식물관련시설중 축사(양잠,양봉,\n양어시설 및 부화장은 제외한다.),\n가축시설, 도축장, 도계장\n※ 가축분뇨의 관리 및 이용에 관한 법률[법률 제12516호, 2014.3.24.,일부개정] 부칙 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우\n1미터\n1미터\n3미터\n0.5미터\n0.5미터\n0.5미터\n1.5미터\n0.5미터\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n인접대지경계선으로부터 건축물까지\n띄어야 하는 거리\n가. 전용주거지역\n(공동주택을 제외한다)\n3미터\n나. 해당 용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장의\n경우 다음에서 정하는 바 에 따른다.\n단, 전용공업지역 및 일반공업지역\n또는 ｢산업입지 및 개발에 관한 법률｣\n에 따른 산업단지에서 건축하는 공장\n을 제외 한다.\n(1) 주거지역\n6미터\n(2) 공업지역 중 준공업 지역\n1미터\n(3) (1) 및 (2)외의 지역\n3미터\n다. 해당 용도로 사용되는 바닥면적의 합계\n1,000제곱미터 이상인 판매시설, 숙박시설(일반 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설 다만, 상업지역에서 건축하는 건축물을 제외 한다.\n1.5미터\n라. 다중이 이용하는 건축물의 경우 다음\n에서 정하는 바에 따른다. 다만,\n상업지역은 제외한다.\n(1) 문화 및 집회시설(전시장 및\n동․식물원에 한한다), 운수시설\n1.5미터\n(2) 의료시설(종합병원에 한한다)\n마. 공동주택의 경우 다음에서 정하는\n바에 따른다. 다만, 상업지역은\n제외한다.\n(1) 아파트\n3미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축물의 경우 다음에서\n정하는 바에 따른다.\n(1) 단독주택 중 다가구주택 ․ 다중주택\n(2) 숙박시설(다목에 해당하지 않는 숙박시설)\n(3) 위험물저장 및 처리시설, 분뇨 및\n쓰레기처리시설, 묘지관련시설, 동물\n및 식물관련시설 중 축사(양잠,양봉,\n양어시설 및 부화장은 제외한다.),\n가축시설, 도축장, 도계장\n※ 가축분뇨의 관리 및 이용에 관한 법률[법률 제12516호, 2014.3.24.,일부개정] 부칙 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우\n1미터\n1미터\n3미터\n0.5미터\n※ 비 고\n1. 대지와 다른 대지사이에 공원․도로․철도․하천․광장․공공공지․녹지\n그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편 의 경계선을 인접대지경계선으로 본다.\n2. 건축물의 각 부분이라 함은 노대, 계단 및 처마 등 이와 유사한 구조 를 포함한다.',
})
