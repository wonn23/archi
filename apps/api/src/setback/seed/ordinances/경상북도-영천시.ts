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

/** 영천시 건축 조례 제36조, 별표 3. 2026-12-25 법제처 원문(2026-11-11 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 영천시',
  sourceTitle: '영천시 건축 조례',
  sourceArticle: '제36조, 별표 3',
  officialId: '2184413',
  promulgationNo: '1444',
  effectiveFrom: '2026-11-11',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2184413',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)으로서 「대기환경보전법」, 「물환경보전법」,「소음․진동관리법」에 의한 배출시설의 설치허가 또는 신고를 요하는 건축물',
      criteriaText: '․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [applies('기타', '배출시설 설치 허가·신고 대상')],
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText: '․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n2,000제곱\n미터 미만\n2,000제곱\n미터 이상',
      criteriaText: '3미터\n5미터',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '2000',
          distanceM: '5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '2000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '5',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 쓰는 바닥면적의 합계가 300제곱미터 이상인 노래연습장, 운수시설 및 위락시설',
      criteriaText: '․ 3미터',
      rules: [
        {
          uses: ['노래연습장', '운수시설', '위락시설'],
          minFloorAreaSqm: '300',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․ 아파트 : 4.5미터\n․ 연립주택 : 3미터\n․ 다세대주택 : 2미터',
      rules: [
        {uses: ['아파트'], distanceM: '4.5'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)',
      criteriaText: '․ 준공업지역: 2미터\n․ 준공업지역 외의 지역: 4미터',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '4',
        ),
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 자동차관련시설 중 세차장, 폐차장, 검사장, 매매장, 정비 공장 및 관광휴게시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)',
      criteriaText: '․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['자동차 관련 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [
              applies('기타', '세차장, 폐차장, 검사장, 매매장 또는 정비공장'),
            ],
          },
          '2',
          '3',
        ),
        ...byIndustrialZone(
          {
            uses: ['관광 휴게시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)으로서 「대기환경보전법」, 「물환경보전법」,「소음․진동관리법」에 의한 배출시설의 설치허가 또는 신고를 요하는 건축물',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n2미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [applies('기타', '배출시설 설치 허가·신고 대상')],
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에 건축하는 건축물을 제외한다.\n2,000제곱\n미터 미만\n2,000제곱\n미터 이상',
      criteriaText: '1.5미터 이상\n3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 해당 용도로 쓰는 바닥면적의 합계가 300제곱미터 이상인 노래연습장, 운수시설 및 위락시설(상업지역에서 건축하는 건축물은 제외한다)',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: ['노래연습장', '운수시설', '위락시설'],
          minFloorAreaSqm: '300',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다.)',
      criteriaText:
        '․ 아파트 : 4미터 이상\n․ 연립주택 : 2.5미터 이상\n․ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역\n: 2미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축물(상업지역에서 건축하는 건축물은 제외한다)',
      criteriaText: '․ 0.5미터 이상',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
      ],
    },
  ],
  sourceText:
    '제36조(대지안의 공지) 법 제58조 및 영 제80조의2 규정에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다. <개정 2026. 11. 11.>[제35조에서 이동 <2021.12.31.>][종전 제36조는 제37조로 이동 <2021.12.31.>]\n[별표 3] <개정 2026. 11. 11.>\n대지 안의 공지 기준(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n비 고\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)으로서 「대기환경보전법」, 「물환경보전법」,「소음․진동관리법」에 의한 배출시설의 설치허가 또는 신고를 요하는 건축물\n․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n2,000제곱\n미터 미만\n2,000제곱\n미터 이상\n3미터\n5미터\n라. 해당 용도로 쓰는 바닥면적의 합계가 300제곱미터 이상인 노래연습장, 운수시설 및 위락시설\n․ 3미터\n마. 공동주택\n․ 아파트 : 4.5미터\n․ 연립주택 : 3미터\n․ 다세대주택 : 2미터\n바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)\n․ 준공업지역: 2미터\n․ 준공업지역 외의 지역: 4미터\n사. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 자동차관련시설 중 세차장, 폐차장, 검사장, 매매장, 정비 공장 및 관광휴게시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)\n․ 준공업지역 : 2미터\n․ 준공업지역 외의 지역 : 3미터\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n비 고\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)으로서 「대기환경보전법」, 「물환경보전법」,「소음․진동관리법」에 의한 배출시설의 설치허가 또는 신고를 요하는 건축물\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n2미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에 건축하는 건축물을 제외한다.\n2,000제곱\n미터 미만\n2,000제곱\n미터 이상\n1.5미터 이상\n3미터 이상\n라. 해당 용도로 쓰는 바닥면적의 합계가 300제곱미터 이상인 노래연습장, 운수시설 및 위락시설(상업지역에서 건축하는 건축물은 제외한다)\n․ 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다.)\n․ 아파트 : 4미터 이상\n․ 연립주택 : 2.5미터 이상\n․ 다세대주택 : 2미터 이상\n바. 해당 용도로 쓰는 바닥면적의 합계가 200제곱미터 이상인 위험물 저장 및 처리시설(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 것은 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역\n: 2미터 이상\n사. 그 밖에 건축물(상업지역에서 건축하는 건축물은 제외한다)\n․ 0.5미터 이상',
})
