import {
  byIndustrialZone,
  defineSetbackRules,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 광양시 건축 조례 제33조, 별표 4. 2026-12-25 법제처 원문(2025-12-31 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 광양시',
  sourceTitle: '광양시 건축 조례',
  sourceArticle: '제33조, 별표 4',
  officialId: '2105721',
  promulgationNo: '2298',
  effectiveFrom: '2025-12-31',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2105721',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\nㆍ 500제곱미터 이상',
      criteriaText:
        'ㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역\n: 3미터 이상',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설 제외), 의료시설(의료시설에 부속되는 장례식장 제외), 운동시설 및 관광휴게시설, 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\nㆍ 1,000제곱미터 이상',
      criteriaText: 'ㆍ 3미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '의료시설',
            '운동시설',
            '관광 휴게시설',
            '종교시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
          notes: ['의료시설에 부속되는 장례식장은 별도 기준을 적용합니다.'],
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
          notes: ['의료시설에 부속되는 장례식장은 별도 기준을 적용합니다.'],
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText: '다. 운수시설\nㆍ5,000제곱미터 이상\nㆍ5,000제곱미터 미만',
      criteriaText: 'ㆍ 2미터 이상\nㆍ 1미터 이상',
      rules: [
        {uses: ['운수시설'], minFloorAreaSqm: '5000', distanceM: '2'},
        {uses: ['운수시설'], maxFloorAreaSqm: '5000', distanceM: '1'},
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 장례시설(의료시설에 부속되는 장례식장 포함), 자원순환 관련 시설(다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외)\nㆍ모든 건축물',
      criteriaText: 'ㆍ 5미터 이상',
      rules: [
        {uses: ['장례식장'], distanceM: '5'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ 아파트 : 2미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '2'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: 'ㆍ 1미터 이상',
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\nㆍ 500제곱미터 이상',
      criteriaText:
        'ㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역\n: 1.5미터 이상',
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
        '다. 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설 제외),문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\nㆍ 1,000제곱미터 이상',
      criteriaText: 'ㆍ 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 운수시설, 의료시설(의료시설에 부속되는 장례식장 제외)\nㆍ 5,000제곱미터 이상\nㆍ 5,000제곱미터 미만',
      criteriaText: 'ㆍ2미터 이상\nㆍ1미터 이상',
      rules: [
        {
          uses: ['운수시설', '의료시설'],
          minFloorAreaSqm: '5000',
          distanceM: '2',
        },
        {
          uses: ['운수시설', '의료시설'],
          maxFloorAreaSqm: '5000',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 장례시설(의료시설에 부속되는 장례식장 포함), 자원순환 관련 시설(다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣ 에 따른 산업단지에서 건축하는 경우 제외)',
      criteriaText: 'ㆍ5미터 이상',
      rules: [
        {uses: ['장례식장'], distanceM: '5'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        'ㆍ 아파트 : 5터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '5'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
  ],
  sourceText:
    '제33조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선(법 제46조제1항에 따른 건축선을 말한다. 지구단위계획 등 별도 계획에 따른 건축한계선은 건축선에서 제외한다) 및 인접대지경계선(대지와 대지 사이에 공원·철도·하천·광장·공공용지·녹지, 그 밖에 건축이 허용되지 않은 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4와 같다.\n【별표 4】<개정 2019. 3. 27.>\n대지안의 공지기준 (제33조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로 쓰는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\nㆍ 500제곱미터 이상\nㆍ 준공업지역 : 1.5미터 이상\nㆍ 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설 제외), 의료시설(의료시설에 부속되는 장례식장 제외), 운동시설 및 관광휴게시설, 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\nㆍ 1,000제곱미터 이상\nㆍ 3미터 이상\n다. 운수시설\nㆍ5,000제곱미터 이상\nㆍ5,000제곱미터 미만\nㆍ 2미터 이상\nㆍ 1미터 이상\n라. 장례시설(의료시설에 부속되는 장례식장 포함), 자원순환 관련 시설(다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외)\nㆍ모든 건축물\nㆍ 5미터 이상\n마. 공동주택\nㆍ 아파트 : 2미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로 쓰는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\nㆍ 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\nㆍ 500제곱미터 이상\nㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역\n: 1.5미터 이상\n다. 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설 제외),문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\nㆍ 1,000제곱미터 이상\nㆍ 1.5미터 이상\n라. 운수시설, 의료시설(의료시설에 부속되는 장례식장 제외)\nㆍ 5,000제곱미터 이상\nㆍ 5,000제곱미터 미만\nㆍ2미터 이상\nㆍ1미터 이상\n마. 장례시설(의료시설에 부속되는 장례식장 포함), 자원순환 관련 시설(다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣ 에 따른 산업단지에서 건축하는 경우 제외)\nㆍ5미터 이상\n바. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\nㆍ 아파트 : 5터 이상\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상\n비고) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 위 기준의 2분의1을 적용한다.',
})
