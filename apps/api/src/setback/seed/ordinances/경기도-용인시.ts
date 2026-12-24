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

/** 용인시 건축 조례 제33조, 별표 2. 2026-12-25 법제처 원문(2026-11-03 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 용인시',
  sourceTitle: '용인시 건축 조례',
  sourceArticle: '제33조, 별표 2',
  officialId: '2181955',
  promulgationNo: '2803',
  effectiveFrom: '2026-11-03',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2181955',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5m 이상\n- 준공업지역 외의 지역 :\n3m 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5m 이상\n- 준공업지역 외의 지역 :\n3m 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '- 3m 이상',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 영 제2조제17호에서 정하는 다중이용 건축물',
      criteriaText: '- 3m 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 영 제2조제17호에서 정하는 다중이용 건축물 중\n바닥면적 합계 1만제곱미터 이상 건축물',
      criteriaText: '- 4m 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '10000',
          distanceM: '4',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '10000',
          distanceM: '4',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '10000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '4',
        },
        {conditions: [floorsFrom(16)], distanceM: '4'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 다목을 제외한 영 제2조제17의2호에서 정하는\n준다중이용 건축물',
      criteriaText: '- 1.5m 이상',
      rules: [
        {
          uses: [
            '종합병원',
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '위락시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 공동주택',
      criteriaText:
        '- 아파트 : 6m\n(다만, 상업지역에 건축하\n는 「주택법」 제2조에\n따른 도시형 생활주택 :\n3m 이상)\n- 연립주택 : 3m 이상\n- 다세대주택 : 1m 이상',
      rules: [
        {uses: ['아파트'], excludedUses: ['도시형생활주택'], distanceM: '6'},
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          zones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {uses: ['연립주택'], excludedUses: ['도시형생활주택'], distanceM: '3'},
        {
          uses: ['다세대주택'],
          excludedUses: ['도시형생활주택'],
          distanceM: '1',
        },
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아. 위에서 정하지 않은 건축물\n(12m 이상의 도로에 접한 경우)',
      criteriaText: '- 1m 이상',
      rules: [
        {
          conditions: [applies('도로접면', '너비 12m 이상 도로')],
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을\n제외한다)',
      criteriaText: '- 1m 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1m 이상\n- 준공업지역 외의 지역 :\n1.5m 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '- 1.5m 이상',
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
        '라. 영 제2조제17호에서 정하는 다중이용건축물\n(상업지역에 건축하는 건축물은 제외한다)',
      criteriaText: '- 3m 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '- 아파트 : 6m\n- 연립주택 : 3m 이상\n- 다세대주택 : 1m 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 위에서 정하지 않은 건축물',
      criteriaText: '- 0.5m 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제33조(대지 안의 공지) 법 제58조에 따른 건축선 및 인접 대지경계선으로부터 건축물의 각 부분(벽, 기둥, 발코니, 노대, 처마끝 등의 외부면을 말한다)까지 띄어야 하는 거리는 별표 2와 같다. 다만, 공동주택의 경우 지구단위계획에 의하여 건축한계선에 관한 내용이 포함된 경우에는 이 규정을 적용하지 아니하다.〈개정 2015. 4. 13, 2017. 5. 4〉\n〔제목개정 2015. 4. 13〕\n〔별표 2〕〈개정 2022. 2. 28〉\n대지 안의 공지기준(제33조 관련)\n1. 건축선으로부터 건축물까지의 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1.5m 이상\n- 준공업지역 외의 지역 :\n3m 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n- 준공업지역 : 1.5m 이상\n- 준공업지역 외의 지역 :\n3m 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n- 3m 이상\n라. 영 제2조제17호에서 정하는 다중이용 건축물\n- 3m 이상\n마. 영 제2조제17호에서 정하는 다중이용 건축물 중\n바닥면적 합계 1만제곱미터 이상 건축물\n- 4m 이상\n바. 다목을 제외한 영 제2조제17의2호에서 정하는\n준다중이용 건축물\n- 1.5m 이상\n사. 공동주택\n- 아파트 : 6m\n(다만, 상업지역에 건축하\n는 「주택법」 제2조에\n따른 도시형 생활주택 :\n3m 이상)\n- 연립주택 : 3m 이상\n- 다세대주택 : 1m 이상\n아. 위에서 정하지 않은 건축물\n(12m 이상의 도로에 접한 경우)\n- 1m 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을\n제외한다)\n- 1m 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1m 이상\n- 준공업지역 외의 지역 :\n1.5m 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n- 1.5m 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물\n(상업지역에 건축하는 건축물은 제외한다)\n- 3m 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n- 아파트 : 6m\n- 연립주택 : 3m 이상\n- 다세대주택 : 1m 이상\n바. 위에서 정하지 않은 건축물\n- 0.5m 이상\n※ 비고\n1) 건축법에 따른 부속건축물로 설치되는 부속용도(경비실, 관리동, 화장실로 한정한다)에 해당하는 건축물 중 연면적 50제곱미터 이하인 경우 건축선으로부터 0.5미터 이상 이격한다.',
})
