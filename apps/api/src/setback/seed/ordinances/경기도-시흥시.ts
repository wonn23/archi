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

/** 시흥시 건축 조례 제28조의2, 별표 4. 2026-12-25 법제처 원문(2026-12-17 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 시흥시',
  sourceTitle: '시흥시 건축 조례',
  sourceArticle: '제28조의2, 별표 4',
  officialId: '2196147',
  promulgationNo: '2661',
  effectiveFrom: '2026-12-17',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196147',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설 중 여객자동차터미널, 교육연구시설 중 도서관, 노유자시설, 운동시설, 위락시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '3000',
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '3',
        },
        {
          uses: ['도서관', '노유자시설', '운동시설', '위락시설'],
          minFloorAreaSqm: '3000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트 : 6미터 이상(도시형생활주택 3미터 이상)\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedUses: ['도시형생활주택'], distanceM: '6'},
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          distanceM: '3',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText:
        'ㆍ1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)',
      rules: [
        {isFallback: true, distanceM: '1'},
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '1',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        'ㆍ1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1미터 이상\nㆍ준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.',
      criteriaText: 'ㆍ1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물을 제외한다) 로서 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설 중 여객자동차터미널, 교육연구시설 중 학원 및 도서관, 노유자시설, 운동시설, 위락시설',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객자동차터미널')],
          distanceM: '1.5',
        },
        {
          uses: ['학원', '도서관', '노유자시설', '운동시설', '위락시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        'ㆍ아파트 : 6미터 이상 (도시형생활주택 3미터 이상)\nㆍ연립주택 : 1.5미터 이상\nㆍ다세대주택 : 0.5미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText:
        'ㆍ0.5미터 이상\n(한옥의 경우에는 처마선 0.5미터\n이상, 외벽선 1미터 이상)',
      rules: [
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제28조의2(대지안의 공지) 법 제58조 및 영 제80조의2 규정에 의하여 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4와 같다.〈개정 2008. 6. 10, 2009. 6. 15〉〔본조신설 2006. 11. 13〕\n〔별표 4〕〈개정 2013. 1. 9〉\n대지의 공지 기준 (제28조의2 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 해당 용도로 쓰는 바닥면적의 합계가 3,000제곱미터 이상인 운수시설 중 여객자동차터미널, 교육연구시설 중 도서관, 노유자시설, 운동시설, 위락시설\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트 : 6미터 이상(도시형생활주택 3미터 이상)\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상\n바. 그 밖에 건축물\nㆍ1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)\n비고: 제1호마목 중 도시형생활주택에 따른 건축물의 부속용도에 해당하는 건축물은 1m 이격한다.(다만, 공유수면 매립지 내 건축물에 한하며, 지구단위계획구역은 제외한다.) <신설 2025. 7. 10>\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\nㆍ준공업지역 : 1미터 이상\nㆍ준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물은 제외한다.\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물을 제외한다) 로서 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설 중 여객자동차터미널, 교육연구시설 중 학원 및 도서관, 노유자시설, 운동시설, 위락시설\nㆍ1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\nㆍ아파트 : 6미터 이상 (도시형생활주택 3미터 이상)\nㆍ연립주택 : 1.5미터 이상\nㆍ다세대주택 : 0.5미터 이상\n바. 그 밖에 건축물\nㆍ0.5미터 이상\n(한옥의 경우에는 처마선 0.5미터\n이상, 외벽선 1미터 이상)',
})
