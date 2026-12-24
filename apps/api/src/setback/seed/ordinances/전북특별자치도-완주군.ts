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

/** 완주군 건축 조례 제28조, 별표 4. 2026-12-25 법제처 원문(2025-11-13 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 완주군',
  sourceTitle: '완주군 건축 조례',
  sourceArticle: '제28조, 별표 4',
  officialId: '2085641',
  promulgationNo: '3460',
  effectiveFrom: '2025-11-13',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2085641',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장',
      criteriaText:
        '• 3m(준공업지역에서 건축하\n는 경우에는 1.5m)이상\n※단, 전용공업지역 및 일반\n공업지역 또는 「산업입지 및 개발에 관한 법률」에\n의한 산업단지는 제외',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고',
      criteriaText:
        '• 3m(준공업지역에서 건축하는 경우에는 1m)이상\n※단, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '3',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 위락시설, 관광휴게시설,\n장례식장',
      criteriaText: '• 3m 이상',
      rules: [
        {
          uses: ['위락시설', '관광 휴게시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 다중이 이용하는 건축물\n(시행령 제2조17호가목에 의한 용도에 한한다)',
      criteriaText: '• 3m 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택(부대시설 및 복리시설은 제외\n한다)',
      criteriaText:
        '• 아파트 : 6m\n• 연립주택 : 3m 이상\n• 다세대주택 : 2m 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '6',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['연립주택'],
          distanceM: '3',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['다세대주택'],
          distanceM: '2',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역',
      criteriaText: '• 1m 이상',
      rules: [{zones: EXCLUSIVE_RESIDENTIAL_ZONES, distanceM: '1'}],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장',
      criteriaText:
        '• 2m(준공업지역에서 건축하는 경우에는 1m)이상\n※다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외), 문화 및 집회시설(전시장 및 동․식물원을 제외), 종교시설, 위락시설, 의료시설 중 종합병원, 관광휴게시설, 장례식장, 운수시설 중 여객용시설, 운동시설',
      criteriaText: '• 2m 이상\n※다만, 상업지역은 제외',
      rules: [
        {
          uses: [
            '판매시설',
            '종교시설',
            '위락시설',
            '종합병원',
            '관광 휴게시설',
            '장례식장',
            '운동시설',
          ],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        },
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText: '라. 공동주택(부대시설 및 복리시설은 제외한다)',
      criteriaText:
        '• 아파트 : 6m\n• 연립주택 : 3m 이상\n• 다세대주택 : 2m 이상\n※다만, 상업지역은 제외',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '6',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 건축물로서 가목 내지 라목에 해당되지 않는 건축물',
      criteriaText: '•0.5m 이상',
      rules: [{minFloorAreaSqm: '500', isFallback: true, distanceM: '0.5'}],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 다가구주택(5가구 이하 제외), 다중주택, 다중생활시설\n※단, 상업지역은 제외한다.',
      criteriaText:
        '•1.0m 이상\n※인접대지경계선으로부터 건축물의 외벽까지 띄어야 하는 거리로 한다',
      rules: [
        {
          uses: ['다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '5가구 이하')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['다중주택', '다중생활시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제28조(대지안 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경하는 경우에는 「국토의 계획 및 이용에 관한 법률」에 의한 용도지역·용도지구, 건축물의 용도 및 규모 등에 따라 건축선 및 인접대지경계선으로부터 별표 4에서 정하는 바에 따라 일정거리 이상을 띄어 건축하여야 한다.<개정 2016.9.29>\n【별표 4】 <개정 2022.12.22>\n대지안의 공지기준(제28조제1항 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장\n• 3m(준공업지역에서 건축하\n는 경우에는 1.5m)이상\n※단, 전용공업지역 및 일반\n공업지역 또는 「산업입지 및 개발에 관한 법률」에\n의한 산업단지는 제외\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고\n• 3m(준공업지역에서 건축하는 경우에는 1m)이상\n※단, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 위락시설, 관광휴게시설,\n장례식장\n• 3m 이상\n라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 다중이 이용하는 건축물\n(시행령 제2조17호가목에 의한 용도에 한한다)\n• 3m 이상\n마. 공동주택(부대시설 및 복리시설은 제외\n한다)\n• 아파트 : 6m\n• 연립주택 : 3m 이상\n• 다세대주택 : 2m 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역\n• 1m 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장\n• 2m(준공업지역에서 건축하는 경우에는 1m)이상\n※다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외), 문화 및 집회시설(전시장 및 동․식물원을 제외), 종교시설, 위락시설, 의료시설 중 종합병원, 관광휴게시설, 장례식장, 운수시설 중 여객용시설, 운동시설\n• 2m 이상\n※다만, 상업지역은 제외\n라. 공동주택(부대시설 및 복리시설은 제외한다)\n• 아파트 : 6m\n• 연립주택 : 3m 이상\n• 다세대주택 : 2m 이상\n※다만, 상업지역은 제외\n마. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 건축물로서 가목 내지 라목에 해당되지 않는 건축물\n•0.5m 이상\n바. 다가구주택(5가구 이하 제외), 다중주택, 다중생활시설\n※단, 상업지역은 제외한다.\n•1.0m 이상\n※인접대지경계선으로부터 건축물의 외벽까지 띄어야 하는 거리로 한다',
})
