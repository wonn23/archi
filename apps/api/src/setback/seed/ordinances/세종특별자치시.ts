import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 세종특별자치시 건축 조례 제37조, 별표 6. 2026-12-24 법제처 원문(2026-08-18 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '세종특별자치시',
  sourceTitle: '세종특별자치시 건축 조례',
  sourceArticle: '제37조, 별표 6',
  officialId: '2163009',
  promulgationNo: '3029',
  effectiveFrom: '2026-08-18',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2163009',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외한다.\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역 : 3미터 이상',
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
        '나. 판매시설, 숙박시설(여관 및 여인숙은 제외함)\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설'],
          excludedUses: ['일반숙박시설'],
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
      facilityText: '다. 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상',
      criteriaText: '•(예정지역 외 지역) 3미터 이상\n•(예정지역) 미적용',
      rules: [
        {
          uses: ['운동시설', '관광 휴게시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 의료시설(장례식장 포함)\n•(예정지역 외 지역)\n1,000제곱미터 이상\n•(예정지역)\n전체',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['의료시설', '장례식장'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          distanceM: '3',
        },
        {
          uses: ['의료시설', '장례식장'],
          conditions: [applies('구역', '행정중심복합도시 예정지역')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 운수시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n•(예정지역 외 지역)\n500제곱미터 이상\n•(예정지역)\n전체',
      criteriaText:
        '•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역)\n3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['운수시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          },
          '1',
          '1.5',
        ),
        {
          uses: ['운수시설'],
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [
            applies('구역', '행정중심복합도시 예정지역'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 자동차관련시설\n(주차장, 운전학원 및 정비학원은 제외함)\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상',
      criteriaText:
        '•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역) 미적용',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['자동차 관련 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [
              excludes('구역', '행정중심복합도시 예정지역'),
              excludes('기타', '주차장, 운전학원 또는 정비학원'),
            ],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아. 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n•(예정지역 외 지역)\n500제곱미터 이상\n•(예정지역)\n200제곱미터 이상',
      criteriaText:
        '•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외 지역 : 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          },
          '1',
          '1.5',
        ),
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [applies('구역', '행정중심복합도시 예정지역')],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '제1호자목',
      boundary: '건축선',
      facilityText: '자. 공동주택',
      criteriaText:
        '• 아파트 : 3미터 이상\n다만, 예정지역 외 지역 내 30세대 미만인 도시형생활주택(원룸형)은 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          notes: [
            '예정지역 외 지역의 30세대 미만 도시형생활주택(원룸형)은 2m 이상 띄웁니다.',
          ],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          conditions: [applies('구역', '행정중심복합도시 예정지역')],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          conditions: [
            excludes('구역', '행정중심복합도시 예정지역'),
            excludes('기타', '30세대 미만(원룸형)'),
          ],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          conditions: [
            excludes('구역', '행정중심복합도시 예정지역'),
            applies('기타', '30세대 미만(원룸형)'),
          ],
          distanceM: '2',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택은 제외함)',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          uses: [],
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 자동차관련시설(운전학원 및 정비학원은 제외함)\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상',
      criteriaText:
        '•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역) 미적용',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['자동차 관련 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [
              excludes('구역', '행정중심복합도시 예정지역'),
              excludes('기타', '운전학원 또는 정비학원'),
            ],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 판매시설,숙박시설(여관 및 여인숙은 제외함), 문화 및 집회시설(전시장 및 동‧ 식물원은 제외함) 및 종교시설.\n다만, 상업지역에서 건축하는 경우 제외함\n• 1,000제곱미터 이상',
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
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 의료시설\n다만, 상업지역에서 건축하는 경우 제외함\n•(예정지역 외 지역)\n1,000제곱미터 이상\n장례식장에 한정\n•(예정지역)\n전체',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['장례식장'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          distanceM: '1.5',
        },
        {
          uses: ['의료시설', '장례식장'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('구역', '행정중심복합도시 예정지역')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 운수시설\n다만, 상업지역에서 건축하는 경우 제외함\n• 전체',
      criteriaText: '•(예정지역 외 지역)\n미적용\n•(예정지역)\n1.5미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('구역', '행정중심복합도시 예정지역')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외함\n•(예정지역 외 지역)\n500제곱미터 이상\n•(예정지역)\n200제곱미터 이상',
      criteriaText:
        '•준공업지역 : 1미터 이상\n•준공업지역 외 지역 : 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [excludes('구역', '행정중심복합도시 예정지역')],
          },
          '1',
          '1.5',
        ),
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
            conditions: [applies('구역', '행정중심복합도시 예정지역')],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText: '아. 공동주택\n다만, 상업지역에서 건축하는 경우는 제외함',
      criteriaText:
        '• 아파트 : 3미터 이상\n다만, 예정지역 외 지역 내 30세대 미만인 도시형생활주택(원룸형)은 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          notes: [
            '예정지역 외 지역의 30세대 미만 도시형생활주택(원룸형)은 2m 이상 띄웁니다.',
          ],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('구역', '행정중심복합도시 예정지역')],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            excludes('구역', '행정중심복합도시 예정지역'),
            excludes('기타', '30세대 미만(원룸형)'),
          ],
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            excludes('구역', '행정중심복합도시 예정지역'),
            applies('기타', '30세대 미만(원룸형)'),
          ],
          distanceM: '2',
        },
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
  ],
  sourceText:
    '제37조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 대지 안의 공지는 별표 6에서 정하는 거리 이상을 띄어야 한다. 다만, 기존 건축물의 수직방향으로의 증축 또는 용도변경을 하는 경우에는 예외로 한다.(개정, 2018. 12. 10.)<개정, 2024. 9. 30.>\n② 제1항 본문에도 불구하고 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 부분에 대해서는 제1항 본문을 적용하지 아니한다.\n[별표 6]\n대지안의 공지기준(제37조제1항 본문 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로 사용되는 바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외한다.\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역 : 3미터 이상\n나. 판매시설, 숙박시설(여관 및 여인숙은 제외함)\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 운동시설 및 관광휴게시설\n• 1,000제곱미터 이상\n•(예정지역 외 지역) 3미터 이상\n•(예정지역) 미적용\n라. 의료시설(장례식장 포함)\n•(예정지역 외 지역)\n1,000제곱미터 이상\n• 3미터 이상\n•(예정지역)\n전체\n마. 문화 및 집회시설(전시장 및 동‧식물원 제외) 및 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n바. 운수시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n•(예정지역 외 지역)\n500제곱미터 이상\n•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역)\n전체\n•(예정지역)\n3미터 이상\n사. 자동차관련시설\n(주차장, 운전학원 및 정비학원은 제외함)\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상\n•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역) 미적용\n아. 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n•(예정지역 외 지역)\n500제곱미터 이상\n•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역)\n200제곱미터 이상\n•(예정지역)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외 지역 : 3미터 이상\n자. 공동주택\n• 아파트 : 3미터 이상\n다만, 예정지역 외 지역 내 30세대 미만인 도시형생활주택(원룸형)은 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n해당 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택은 제외함)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역 : 1.5미터 이상\n다. 자동차관련시설(운전학원 및 정비학원은 제외함)\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우는 제외함.\n• 500제곱미터 이상\n•(예정지역 외 지역)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외 지역 : 1.5미터 이상\n•(예정지역) 미적용\n라. 판매시설,숙박시설(여관 및 여인숙은 제외함), 문화 및 집회시설(전시장 및 동‧ 식물원은 제외함) 및 종교시설.\n다만, 상업지역에서 건축하는 경우 제외함\n• 1,000제곱미터 이상\n• 1.5미터 이상\n마. 의료시설\n다만, 상업지역에서 건축하는 경우 제외함\n•(예정지역 외 지역)\n1,000제곱미터 이상\n장례식장에 한정\n• 1.5미터 이상\n•(예정지역)\n전체\n바. 운수시설\n다만, 상업지역에서 건축하는 경우 제외함\n• 전체\n•(예정지역 외 지역)\n미적용\n•(예정지역)\n1.5미터 이상\n사. 위험물 저장 및 처리시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외함\n•(예정지역 외 지역)\n500제곱미터 이상\n•준공업지역 : 1미터 이상\n•준공업지역 외 지역 : 1.5미터 이상\n•(예정지역)\n200제곱미터 이상\n아. 공동주택\n다만, 상업지역에서 건축하는 경우는 제외함\n• 아파트 : 3미터 이상\n다만, 예정지역 외 지역 내 30세대 미만인 도시형생활주택(원룸형)은 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 : 1미터 이상',
})
