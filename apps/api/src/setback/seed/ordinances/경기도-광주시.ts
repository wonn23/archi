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

/** 광주시 건축 조례 제37조, 별표 3. 2026-12-25 법제처 원문(2025-04-15 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 광주시',
  sourceTitle: '광주시 건축 조례',
  sourceArticle: '제37조, 별표 3',
  officialId: '2029603',
  promulgationNo: '1658',
  effectiveFrom: '2025-04-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2029603',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상',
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
        '나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText: '다. 영 제2조제17호에서 정하는 다중이용건축물',
      criteriaText: '• 3미터 이상',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\nㆍ자연녹지지역ㆍ생산녹지지역ㆍ계획관리지역(제2종지구단위계획구역은 제외한다)ㆍ생산관리지역 : 1.5미터 이상\nㆍ그 밖의 지역 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '2'},
        {
          uses: ['다세대주택'],
          distanceM: '1',
          notes: [
            '경사지붕을 설치하면 지붕과 처마 끝선에서 1m 이상 띄웁니다(별표 3 제1호 단서).',
          ],
        },
        {
          uses: ['다세대주택'],
          zones: ['자연녹지지역', '생산녹지지역', '생산관리지역'],
          distanceM: '1.5',
          notes: [
            '경사지붕을 설치하면 지붕과 처마 끝선에서 1m 이상 띄웁니다(별표 3 제1호 단서).',
          ],
        },
        {
          uses: ['다세대주택'],
          zones: ['계획관리지역'],
          conditions: [excludes('구역', '제2종 지구단위계획구역')],
          distanceM: '1.5',
          notes: [
            '경사지붕을 설치하면 지붕과 처마 끝선에서 1m 이상 띄웁니다(별표 3 제1호 단서).',
          ],
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 그 밖에 모든 건축물',
      criteriaText:
        '• 1미터 이상 [단, 자연녹지지역ㆍ생산녹지지역ㆍ계획관리지역(제2종지구단위계획구역은 제외한다)ㆍ생산관리지역에서 다가구주택 건축시 1.5미터 이상]',
      rules: [
        {isFallback: true, distanceM: '1'},
        {
          uses: ['다가구주택'],
          zones: ['자연녹지지역', '생산녹지지역', '생산관리지역'],
          isFallback: true,
          distanceM: '1.5',
          notes: [
            '경사지붕을 설치하면 지붕과 처마 끝선에서 1m 이상 띄웁니다(별표 3 제1호 단서).',
          ],
        },
        {
          uses: ['다가구주택'],
          zones: ['계획관리지역'],
          conditions: [excludes('구역', '제2종 지구단위계획구역')],
          isFallback: true,
          distanceM: '1.5',
          notes: [
            '경사지붕을 설치하면 지붕과 처마 끝선에서 1m 이상 띄웁니다(별표 3 제1호 단서).',
          ],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '• 1미터 이상',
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상',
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
        '다. 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동‧ 식물원 제외) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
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
      facilityText: '라. 영 제2조제17호에서 정하는 다중이용건축물',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
        {conditions: [floorsFrom(16)], distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 모든 건축물',
      criteriaText: '• 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제37조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지 경계선으로부터 건축물의 각 부분까지 띄어야하는 거리의 기준은 별표 3과 같다.\n[별표 3]\n대지안의 공지기준 (제37조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 영 제2조제17호에서 정하는 다중이용건축물\n• 3미터 이상\n라. 공동주택\n• 아파트 : 6미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\nㆍ자연녹지지역ㆍ생산녹지지역ㆍ계획관리지역(제2종지구단위계획구역은 제외한다)ㆍ생산관리지역 : 1.5미터 이상\nㆍ그 밖의 지역 : 1미터 이상\n마. 그 밖에 모든 건축물\n• 1미터 이상 [단, 자연녹지지역ㆍ생산녹지지역ㆍ계획관리지역(제2종지구단위계획구역은 제외한다)ㆍ생산관리지역에서 다가구주택 건축시 1.5미터 이상]\n(다만, 다세대주택 및 다가구주택의 기준 적용에 있어서 경사지붕(처마끝선이 외벽으로부터 30센티미터 돌출되는 경우에 한한다)을 설치하는 경우에는 지붕, 처마의 끝선으로부터 건축선까지 띄어야 하는 거리는 상기 규정에도 불구하고 1미터 이상으로 한다)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 1.5미터 이상\n다. 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동‧ 식물원 제외) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외\n• 1,000제곱미터 이상\n• 1.5미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물\n• 1.5미터 이상\n마. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 6미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상\n바. 그 밖에 모든 건축물\n• 0.5미터 이상',
})
