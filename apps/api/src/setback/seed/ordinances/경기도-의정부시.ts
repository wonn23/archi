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

/** 의정부시 건축 조례 제45조, 별표 3. 2026-12-25 법제처 원문(2026-08-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 의정부시',
  sourceTitle: '의정부시 건축 조례',
  sourceArticle: '제45조, 별표 3',
  officialId: '2163451',
  promulgationNo: '3727',
  effectiveFrom: '2026-08-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2163451',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합 계가 500 제곱미터 이상인 공장ㆍ창고\n(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따 른 산업단지는 제외)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업외의 지역 : 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '창고시설'],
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
        '나. 해당 용도로 사용되는 바닥면적의 합 계가 1,000 제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물 원 제외), 종교시설, 의료시설 중 종합 병원, 운동시설 중 골프연습장, 장례식 장',
      criteriaText:
        'ㆍ3미터 이상\n다만, 「전통시장 및 상점가 육성을 위한 특별법」제53조의2 및 같은 법 시행령 제31조의2에 해당하는 건축물로서 도로와 3면 이상을 접하는 경우 1.5미터 이상, 2면 이하로 접하는 경우 2미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['종합병원', '골프연습장', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText: '다. 공동주택',
      criteriaText:
        'ㆍ아파트 : 3미터이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 위험물저장 및 처리시설(주유소 및 석 유판매소, 액화가스판매소, 도료류 판 매소는 제외),자동차관련시설(주차장은 제외), 분뇨 및 쓰레기처리시설, 묘지 관련시설',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          conditions: [
            excludes(
              '기타',
              '주유소·석유판매소, 액화가스판매소 또는 도료류판매소',
            ),
          ],
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          conditions: [excludes('기타', '주차장')],
          distanceM: '2',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '2'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 가~라에서 정하지 않은 건축물. 다만, 신축 및 수평 증축에 한 함',
      criteriaText: 'ㆍ폭 12미터 이상 도로 : 1미터 이상',
      rules: [
        {
          conditions: [applies('도로접면', '너비 12m 이상 도로')],
          isFallback: true,
          distanceM: '1',
          notes: ['신축과 수평 증축에만 적용합니다.'],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택 제외)',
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
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도에 사용되는 바닥면적의 합 계가 500 제곱미터 이상인 공장(전용공 업지역 및 일반 공업지역 또는「산업입 지 및 개발에 관한 법률」에 의한 산업 단지는 제외)',
      criteriaText:
        'ㆍ준공업지역 : 1미터 이상\nㆍ준공업외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합 계가 1,000 제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물 원 제외), 종교시설, 의료시설 중 종합 병원, 운동시설 중 골프연습장, 장례식장.\n다만, 상업지역에서 건축하는 건축물은 제외',
      criteriaText:
        'ㆍ3미터 이상\n다만, 「전통시장 및 상점가 육성을 위한 특별법」제53조의2 및 같은 법 시행령 제31조의2에 해당하는 건축물은 1미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['종합병원', '골프연습장', '장례식장'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText: '라. 공동주택\n(상업지역에서 건축하는 공동주택 제외)',
      criteriaText:
        'ㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 가～라에서 정하지 않는 건축물',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제45조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3] <개정 2016.9.28.>\n대지안의 공지(제45조 관련)\n1. 건축선으로 부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n띄 어 야 할 거 리\n가. 해당 용도로 사용되는 바닥면적의 합 계가 500 제곱미터 이상인 공장ㆍ창고\n(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따 른 산업단지는 제외)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합 계가 1,000 제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물 원 제외), 종교시설, 의료시설 중 종합 병원, 운동시설 중 골프연습장, 장례식 장\nㆍ3미터 이상\n다만, 「전통시장 및 상점가 육성을 위한 특별법」제53조의2 및 같은 법 시행령 제31조의2에 해당하는 건축물로서 도로와 3면 이상을 접하는 경우 1.5미터 이상, 2면 이하로 접하는 경우 2미터 이상\n다. 공동주택\nㆍ아파트 : 3미터이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상\n라. 위험물저장 및 처리시설(주유소 및 석 유판매소, 액화가스판매소, 도료류 판 매소는 제외),자동차관련시설(주차장은 제외), 분뇨 및 쓰레기처리시설, 묘지 관련시설\nㆍ2미터 이상\n마. 가~라에서 정하지 않은 건축물. 다만, 신축 및 수평 증축에 한 함\nㆍ폭 12미터 이상 도로 : 1미터 이상\n2. 인접대지경계선으로 부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n띄 어 야 할 거 리\n가. 전용주거지역에 건축하는 건축물\n(공동주택 제외)\nㆍ1미터 이상\n나. 해당 용도에 사용되는 바닥면적의 합 계가 500 제곱미터 이상인 공장(전용공 업지역 및 일반 공업지역 또는「산업입 지 및 개발에 관한 법률」에 의한 산업 단지는 제외)\nㆍ준공업지역 : 1미터 이상\nㆍ준공업외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합 계가 1,000 제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물 원 제외), 종교시설, 의료시설 중 종합 병원, 운동시설 중 골프연습장, 장례식장.\n다만, 상업지역에서 건축하는 건축물은 제외\nㆍ3미터 이상\n다만, 「전통시장 및 상점가 육성을 위한 특별법」제53조의2 및 같은 법 시행령 제31조의2에 해당하는 건축물은 1미터 이상\n라. 공동주택\n(상업지역에서 건축하는 공동주택 제외)\nㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1미터 이상\n마. 가～라에서 정하지 않는 건축물\nㆍ0.5미터 이상',
})
