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

/** 포천시 건축 조례 제28조, 별표 3. 2026-12-25 법제처 원문(2025-12-22 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 포천시',
  sourceTitle: '포천시 건축 조례',
  sourceArticle: '제28조, 별표 3',
  officialId: '2095735',
  promulgationNo: '1840',
  effectiveFrom: '2025-12-22',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2095735',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: '․준공업지역 : 1.5미터 이상\n․준공업외지역 : 3미터 이상',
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
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: '․준공업지역 : 1.5미터 이상\n․준공업외지역 : 3미터 이상',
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
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (일반숙박시설 및 생활숙박시설을 제외한 다), 문화 및 집회시설(전시장 및 동․식물 원을 제외한다) 및 종교시설',
      criteriaText: '․ 3.0미터 이상',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 의료시설(종합병원, 정신병원, 격리병원에 한한다), 장례식장, 운수시설 중 여객자동차터미널, 교육연구시설 중 학원 및 도서관, 수련시설',
      criteriaText: '․ 3.0미터 이상',
      rules: [
        {
          uses: [
            '종합병원',
            '정신병원',
            '격리병원',
            '장례식장',
            '학원',
            '도서관',
            '수련시설',
          ],
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․ 아파트 : 6.0미터\n․ 연립주택 : 4.0미터\n․ 다세대 : 2.0미터',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '4'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText: '․ 1미터 이상',
      rules: [{isFallback: true, distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: '․1.0미터 이상',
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
        '나. 당해 용도로 사용되는 바닥면적의 합계 가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 1.0미터 이상\n․준공업지역 외의 지역 : 1.5 미터\n이상',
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
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시 설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․1.5미터 이상',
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
        '라. 의료시설(종합병원, 정신병원, 격리병원에 한한다), 장례식장, 운수시설 중 여객자동차터미널, 교육연구시설중 학원 및 도서관, 수련시설(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText:
        '․1.5미터 이상\n(단, 의료시설의 병원 중 정신병원, 격리병원과 장례식장의 경우 6.0미터)',
      rules: [
        {
          uses: ['종합병원', '학원', '도서관', '수련시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['정신병원', '격리병원', '장례식장'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
        },
        {
          uses: ['운수시설'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '․아파트 : 6.0미터\n․연립주택 : 4.0미터\n․다세대주택 : 1.0미터 이상(단, 채광을 위한 창문 등이 있는 벽면은 3.0미터 이상)',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '채광창이 있는 벽면')],
          distanceM: '1',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '채광창이 있는 벽면')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText: '· 0.5미터',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제28조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다. 다만, 한옥을 건축하는 경우에는 「한옥 등 건축자산의 진흥에 관한 법률」에 따른다. <개정 2014.10.13, 2019.7.3., 2020.7.1.>[본조 신설 2007.1.10]\n[별표 3] <개정 2024. 2. 21., 2025. 12. 22.>\n대지 안의 공지 기준(제28조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업외지역 : 3미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업외지역 : 3미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (일반숙박시설 및 생활숙박시설을 제외한 다), 문화 및 집회시설(전시장 및 동․식물 원을 제외한다) 및 종교시설\n․ 3.0미터 이상\n라. 의료시설(종합병원, 정신병원, 격리병원에 한한다), 장례식장, 운수시설 중 여객자동차터미널, 교육연구시설 중 학원 및 도서관, 수련시설\n․ 3.0미터 이상\n마. 공동주택\n․ 아파트 : 6.0미터\n․ 연립주택 : 4.0미터\n․ 다세대 : 2.0미터\n바. 그 밖에 건축물\n․ 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n․1.0미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계 가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1.0미터 이상\n․준공업지역 외의 지역 : 1.5 미터\n이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시 설(일반숙박시설 및 생활숙박시설을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․1.5미터 이상\n라. 의료시설(종합병원, 정신병원, 격리병원에 한한다), 장례식장, 운수시설 중 여객자동차터미널, 교육연구시설중 학원 및 도서관, 수련시설(상업지역에서 건축하는 건축물을 제외한다)\n․1.5미터 이상\n(단, 의료시설의 병원 중 정신병원, 격리병원과 장례식장의 경우 6.0미터)\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n․아파트 : 6.0미터\n․연립주택 : 4.0미터\n․다세대주택 : 1.0미터 이상(단, 채광을 위한 창문 등이 있는 벽면은 3.0미터 이상)\n바. 그 밖에 건축물\n· 0.5미터\n비고\n1) 제1호가목 및 제2호나목에 따른 건축물의 부속용도에 해당하는 건축물은 주된 용도에 적용되는 대지의 공지 기준의 1/2를 적용한다.',
})
