import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  INDUSTRIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 경주시 건축 조례 제28조, 별표 4. 2026-12-25 법제처 원문(2025-10-01 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 경주시',
  sourceTitle: '경주시 건축 조례',
  sourceArticle: '제28조, 별표 4',
  officialId: '2075527',
  promulgationNo: '1918',
  effectiveFrom: '2025-10-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2075527',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외 한다)',
      criteriaText:
        'ㆍ 준공업지역 2미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에 건축하는 창고를 제외 한다)',
      criteriaText:
        'ㆍ 준공업지역 2미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원 제외), 종교시설 다만 특화경관지구에 건축하는 건축물은 제외한다.',
      criteriaText: 'ㆍ 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '종교시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('구역', '특화경관지구')],
          distanceM: '3',
        },
        {
          uses: ['숙박시설', '문화 및 집회시설'],
          excludedUses: ['일반숙박시설', '생활숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('구역', '특화경관지구')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원, 격리병원에 한한다), 위락시설, 자원순환관련시설, 운수시설, 묘지관련시설, 장례식장',
      criteriaText:
        'ㆍ 3미터 이상\n(산업입지 및 개발에 관한 법률에 의한 산업단지, 준공업지역 및 공업지역내에 건축하는 자원순환관련시설은 제외 한다)',
      rules: [
        {
          uses: [
            '종합병원',
            '격리병원',
            '위락시설',
            '운수시설',
            '묘지 관련 시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['자원순환 관련 시설'],
          minFloorAreaSqm: '1000',
          excludedZones: INDUSTRIAL_ZONES,
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ 아 파 트 4미터 이상\nㆍ 연립주택 2미터 이상\nㆍ 다 세 대 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 도시형생활주택, 기숙사(해당용도로 쓰는\n바닥면적의 합계가 1,000㎡이상인 건축물)',
      criteriaText:
        'ㆍ 단지형연립주택 2미터이상\nㆍ 단지형다세대주택 1미터이상\nㆍ 원룸형\n- 아파트 4미터이상\n- 연립주택 2미터이상\n- 다세대주택 1미터 이상\nㆍ 기숙사 4미터이상',
      rules: [
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          distanceM: '4',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['아파트', '다세대주택'],
          distanceM: '2',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['아파트', '연립주택'],
          distanceM: '1',
        },
        {uses: ['기숙사'], minFloorAreaSqm: '1000', distanceM: '4'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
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
        '나. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외 한다)',
      criteriaText:
        'ㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역 : 2미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화및집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설, 다만, 상업지역에 건축하는 건축물을 제외한다.',
      criteriaText: 'ㆍ 1.5미터 이상',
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
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원, 격리병원에 한한다), 묘지관련시설, 장례식장, 위락시설, 자원순환관련시설, 운수시설, 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText:
        'ㆍ 3미터 이상\n(산업입지 및 개발에 관한 법률에 의한 산업단지, 준공업지역 및 공업지역내에 건축하는 자원순환관련시설은 제외 한다)\nㆍ운수시설 중 물류창고\n1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: [
            '종합병원',
            '격리병원',
            '묘지 관련 시설',
            '장례식장',
            '위락시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        }),
        {
          uses: ['자원순환 관련 시설'],
          minFloorAreaSqm: '1000',
          excludedZones: [...INDUSTRIAL_ZONES, ...COMMERCIAL_ZONES],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
        {
          uses: ['자원순환 관련 시설'],
          minFloorAreaSqm: '1000',
          zones: COMMERCIAL_ZONES,
          conditions: [
            excludes('스프링클러', '자동식 소화설비'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '3',
        },
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '물류창고')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '물류창고')],
          distanceM: '1',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택 (상업지역에 건축하는 공동주택으로서 스프링클러나 이밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외 한다)',
      criteriaText:
        'ㆍ 아 파 트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다 세 대 : 1미터 이상\nㆍ 도시형생활주택 : 2미터이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
        ...exceptSprinkledInCommercial({
          uses: ['도시형생활주택'],
          distanceM: '2',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 상업지역이 아닌 지역에 건축하는 건축물로서 업무시설, 도시형생활주택 및 단독주택(다가구주택에 한한다)',
      criteriaText:
        'ㆍ 업무시설 및 단독주택\n1미터 이상\n(단 20m이상 도로에 접한 건축물은 제외한다)\nㆍ 단지형연립주택 2미터이상\nㆍ 단지형다세대주택 1미터이상\nㆍ 원룸형\n- 아파트 4미터이상\n- 연립주택 2미터이상\n- 다세대주택 1미터 이상',
      rules: [
        {
          uses: ['업무시설', '다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('도로접면', '너비 20m 이상 도로')],
          distanceM: '1',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['아파트', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['아파트', '연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
        },
      ],
    },
  ],
  sourceText:
    '제28조(대지안의 공지) 법 제58조 및 영 제80조의2 규정에 의하여 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄워야 하는 거리는 별표 4와 같다. <개정 2021.12.24.>\n■ 경주시 건축 조례 [별표 4] <개정 2021.12.24., 2025. 10. 1.>\n대지안의 공지 기준[제28조 관련]\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축선으로부터\n띄어야 하는 거리\n가. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외 한다)\nㆍ 준공업지역 2미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에 건축하는 창고를 제외 한다)\nㆍ 준공업지역 2미터 이상\nㆍ 준공업지역 외의 지역\n3미터 이상\n다. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원 제외), 종교시설 다만 특화경관지구에 건축하는 건축물은 제외한다.\nㆍ 3미터 이상\n라. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원, 격리병원에 한한다), 위락시설, 자원순환관련시설, 운수시설, 묘지관련시설, 장례식장\nㆍ 3미터 이상\n(산업입지 및 개발에 관한 법률에 의한 산업단지, 준공업지역 및 공업지역내에 건축하는 자원순환관련시설은 제외 한다)\n마. 공동주택\nㆍ 아 파 트 4미터 이상\nㆍ 연립주택 2미터 이상\nㆍ 다 세 대 1미터 이상\n바. 도시형생활주택, 기숙사(해당용도로 쓰는\n바닥면적의 합계가 1,000㎡이상인 건축물)\nㆍ 단지형연립주택 2미터이상\nㆍ 단지형다세대주택 1미터이상\nㆍ 원룸형\n- 아파트 4미터이상\n- 연립주택 2미터이상\n- 다세대주택 1미터 이상\nㆍ 기숙사 4미터이상\n2. 인접대지 경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n인접대지 경계선으로부터\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ 1미터 이상\n나. 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외 한다)\nㆍ 준공업지역 : 1미터 이상\nㆍ 준공업지역 외의 지역 : 2미터 이상\n다. 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설 및 생활숙박시설을 제외한다), 문화및집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설, 다만, 상업지역에 건축하는 건축물을 제외한다.\nㆍ 1.5미터 이상\n라. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 의료시설(종합병원, 격리병원에 한한다), 묘지관련시설, 장례식장, 위락시설, 자원순환관련시설, 운수시설, 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\nㆍ 3미터 이상\n(산업입지 및 개발에 관한 법률에 의한 산업단지, 준공업지역 및 공업지역내에 건축하는 자원순환관련시설은 제외 한다)\nㆍ운수시설 중 물류창고\n1미터 이상\n마. 공동주택 (상업지역에 건축하는 공동주택으로서 스프링클러나 이밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외 한다)\nㆍ 아 파 트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다 세 대 : 1미터 이상\nㆍ 도시형생활주택 : 2미터이상\n바. 상업지역이 아닌 지역에 건축하는 건축물로서 업무시설, 도시형생활주택 및 단독주택(다가구주택에 한한다)\nㆍ 업무시설 및 단독주택\n1미터 이상\n(단 20m이상 도로에 접한 건축물은 제외한다)\nㆍ 단지형연립주택 2미터이상\nㆍ 단지형다세대주택 1미터이상\nㆍ 원룸형\n- 아파트 4미터이상\n- 연립주택 2미터이상\n- 다세대주택 1미터 이상',
})
