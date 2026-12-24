import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 보령시 건축 조례 제33조, 별표 3. 2026-12-25 법제처 원문(2025-09-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 보령시',
  sourceTitle: '보령시 건축 조례',
  sourceArticle: '제33조, 별표 3',
  officialId: '2066811',
  promulgationNo: '2207',
  effectiveFrom: '2025-09-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2066811',
  items: [
    {
      key: '인접대지경계선 가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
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
      key: '건축선 나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역 : 1.5미터\nㆍ준공업지역 외의 지역\n: 3미터',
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
      key: '인접대지경계선 나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역 : 1미터\nㆍ준공업지역 외의\n지역 : 1.5미터',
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
      key: '건축선 다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: 'ㆍ준공업지역 : 1.5미터\nㆍ준공업지역 외의 지역\n: 3미터',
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
      key: '건축선 라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: '3미터',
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
      key: '인접대지경계선 라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: '1.5미터\n(상업지역 제외)',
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
      key: '건축선 마목',
      boundary: '건축선',
      facilityText: '마. 운수시설, 의료시설 중 종합병원',
      criteriaText: '3미터',
      rules: [{uses: ['운수시설', '종합병원'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 마목',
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
      key: '건축선 바목(1)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 바목(1)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\nㆍ 상업지역 제외\n(1) 아파트',
      criteriaText: '3미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '건축선 바목(2)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 바목(2)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\nㆍ 상업지역 제외\n(2) 연립주택',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '건축선 바목(3)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '인접대지경계선 바목(3)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\nㆍ 상업지역 제외\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '인접대지경계선 사목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택',
      criteriaText: '1미터',
      rules: [{uses: ['다가구주택'], distanceM: '1'}],
    },
    {
      key: '건축선 사목(2)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 위험물저장 및 처리시설',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 사목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 위험물저장 및 처리시설',
      criteriaText: '2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '건축선 사목(3)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 동물 및 식물관련시설 중 도축장 도계장ㆍ축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한정한다) 분뇨 및 쓰레기처리시설, 묘지관련시설, 자동차관련시설',
      criteriaText: '3미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {
          uses: ['자원순환 관련 시설', '묘지 관련 시설', '자동차 관련 시설'],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 사목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 동물 및 식물관련시설 중 도축장 도계장ㆍ축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한정한다) 분뇨 및 쓰레기처리시설, 묘지관련시설, 자동차관련시설',
      criteriaText: '3미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {
          uses: ['자원순환 관련 시설', '묘지 관련 시설', '자동차 관련 시설'],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 사목(4)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['장례식장'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 사목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['장례식장'], distanceM: '3'}],
    },
    {
      key: '건축선 아목',
      boundary: '건축선',
      facilityText:
        '아. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역, 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가 건물',
      criteriaText:
        'ㆍ대지가 도로와 3면 이상 접하는 경우: 1.5미터\nㆍ대지가 도로와 2면 이하로 접하는 경우: 2미터',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies(
              '별도대상',
              '시장정비사업 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '인접대지경계선 아목',
      boundary: '인접대지경계선',
      facilityText:
        '아. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역, 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가 건물',
      criteriaText: '1미터\n(상업지역 제외)',
      rules: [
        {
          zones: [...GENERAL_RESIDENTIAL_ZONES, '준주거지역', '준공업지역'],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제33조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에도 불구하고 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 부분에 대해서는 이를 적용하지 않는다. <개정 2020.10.30.>\n[별표 3]\n대지 안의 공지 (제33조제1항 관련)\n대상 건축물\n건축선으로부터 건축물까지 띄어야 하는 거리\n인접대지경계선으로부터\n건축물까지 띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n-\n1미터\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1.5미터\nㆍ준공업지역 외의 지역\n: 3미터\nㆍ준공업지역 : 1미터\nㆍ준공업지역 외의\n지역 : 1.5미터\n다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ준공업지역 : 1.5미터\nㆍ준공업지역 외의 지역\n: 3미터\n-\n라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\n3미터\n1.5미터\n(상업지역 제외)\n마. 운수시설, 의료시설 중 종합병원\n3미터\n1.5미터\n(상업지역 제외)\n바. 공동주택\nㆍ 상업지역 제외\n(1) 아파트\n3미터\n3미터\n(2) 연립주택\n2미터\n1.5미터\n(3) 다세대주택\n1미터\n1미터\n사. 그 밖의 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택\n-\n1미터\n(2) 위험물저장 및 처리시설\n2미터\n2미터\n(3) 동물 및 식물관련시설 중 도축장 도계장ㆍ축사(해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 경우에 한정한다) 분뇨 및 쓰레기처리시설, 묘지관련시설, 자동차관련시설\n3미터\n3미터\n(4) 장례식장\n3미터\n3미터\n아. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역, 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가 건물\nㆍ대지가 도로와 3면 이상 접하는 경우: 1.5미터\nㆍ대지가 도로와 2면 이하로 접하는 경우: 2미터\n1미터\n(상업지역 제외)\n비 고\n사목(3)에 해당하는 건축물(분뇨 및 쓰레기처리시설, 묘지관련시설은 제외한다) 중 「가축분뇨의 관리 및 이용에 관한 법률」 부칙<법률 제12516호> 제9조에 해당하는 배출시설(처리시설 포함)의 경우에는 적용하지 않는다.\n각 목에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지안의 공지 기준을 2분의 1로 완화하여 적용한다.',
})
