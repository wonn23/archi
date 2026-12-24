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

/** 충주시 건축 조례 제31조, 별표 2. 2026-12-25 법제처 원문(2026-04-30 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 충주시',
  sourceTitle: '충주시 건축 조례',
  sourceArticle: '제31조, 별표 2',
  officialId: '2126689',
  promulgationNo: '2527',
  effectiveFrom: '2026-04-30',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2126689',
  items: [
    {
      key: '제1호항목 1번째',
      boundary: '건축선',
      facilityText:
        '▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장\n※ 단, 전용공업지역 및 일반공업지역\n또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상',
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
      key: '제1호항목 2번째',
      boundary: '건축선',
      facilityText:
        '▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고\n※ 단, 전용공업지역 및 일반공업지역\n또는 「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상',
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
      key: '제1호항목 3번째',
      boundary: '건축선',
      facilityText:
        '▪ 해당용도로 사용되는 바닥면적의\n합계가 1천제곱미터 이상인 판매시설,\n숙박시설(여관 및 여인숙 제외), 문화\n및 집회시설(전시장 및 동․식물원 제외),\n종교시설',
      criteriaText: '- 3미터 이상',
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
      key: '제1호항목 4번째',
      boundary: '건축선',
      facilityText: '▪ 다중이용건축물',
      criteriaText: '- 3미터 이상',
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
      key: '제1호항목 5번째',
      boundary: '건축선',
      facilityText: '▪ 공동주택',
      criteriaText:
        '- 아파트 : 6미터\n- 연립주택 : 3미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호항목 6번째',
      boundary: '건축선',
      facilityText:
        '▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설',
      criteriaText:
        '- 3미터 이상\n- 2미터 이상\n- 5미터 이상(단, 공익사업을 위한 마을하수처리장 2미터 이상)\n- 5미터 이상',
      rules: [
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '2',
        },
        {
          uses: ['자원순환 관련 시설'],
          distanceM: '5',
          notes: ['공익사업을 위한 마을하수처리장은 2m 이상 띄웁니다.'],
        },
        {uses: ['묘지 관련 시설'], distanceM: '5'},
      ],
    },
    {
      key: '제2호항목 1번째',
      boundary: '인접대지경계선',
      facilityText: '▪ 전용주거지역에 건축하는 건축물\n(공동주택 제외)',
      criteriaText: '- 1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호항목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장\n※ 단, 전용공업지역 및 일반공업지역\n또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외',
      criteriaText:
        '- 준공업지역 : 2미터 이상\n- 준공업지역 외의 지역 : 3미터 이상',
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
      key: '제2호항목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 해당용도로 사용되는 바닥면적의\n합계가 1천제곱미터 이상인 판매시설,\n숙박시설(여관 및 여인숙 제외), 문화\n및 집회시설(전시장 및 동․식물원 제외),\n종교시설(단, 상업지역 제외)',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호항목 4번째',
      boundary: '인접대지경계선',
      facilityText: '▪ 다중이용건축물(단, 상업지역 제외)',
      criteriaText: '- 4미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '4',
        },
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '4',
        },
      ],
    },
    {
      key: '제2호항목 5번째',
      boundary: '인접대지경계선',
      facilityText: '▪ 공동주택(단, 상업지역 제외)',
      criteriaText:
        '- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호항목 6번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 다가구주택(단, 상업지역 제외)\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설\n▪ 그 밖의 건축물',
      criteriaText:
        '- 1미터 이상\n- 2미터 이상\n- 2미터 이상\n- 5미터 이상\n- 5미터 이상\n- 0.5미터 이상',
      rules: [
        {uses: ['다가구주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '2'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '2',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '5'},
        {isFallback: true, distanceM: '0.5'},
      ],
    },
  ],
  sourceText:
    '제31조(대지의 공지) 법 제58조와 영 제80조의2에 따라 건축물을 건축하는 경우에는 별표 2에서 정한 기준에 따라 건축선, 인접대지 경계선으로부터 건축물까지 띄워서 건축하여야 한다.\n[별표 2]\n대지안의 공지기준(제31조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준의 범위\n▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장\n※ 단, 전용공업지역 및 일반공업지역\n또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 창고\n※ 단, 전용공업지역 및 일반공업지역\n또는 「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n▪ 해당용도로 사용되는 바닥면적의\n합계가 1천제곱미터 이상인 판매시설,\n숙박시설(여관 및 여인숙 제외), 문화\n및 집회시설(전시장 및 동․식물원 제외),\n종교시설\n- 3미터 이상\n▪ 다중이용건축물\n- 3미터 이상\n▪ 공동주택\n- 아파트 : 6미터\n- 연립주택 : 3미터 이상\n- 다세대주택 : 1미터 이상\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설\n- 3미터 이상\n- 2미터 이상\n- 5미터 이상(단, 공익사업을 위한 마을하수처리장 2미터 이상)\n- 5미터 이상\n비고 : 부속건축물은 영 별표2의 “건축조례에서 정하는 기준”의 최소기준(0.5m) 이상으로 한다.\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준의 범위\n▪ 전용주거지역에 건축하는 건축물\n(공동주택 제외)\n- 1미터 이상\n▪ 해당용도로 사용되는 바닥면적의\n합계가 500제곱미터 이상인 공장\n※ 단, 전용공업지역 및 일반공업지역\n또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지는 제외\n- 준공업지역 : 2미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n▪ 해당용도로 사용되는 바닥면적의\n합계가 1천제곱미터 이상인 판매시설,\n숙박시설(여관 및 여인숙 제외), 문화\n및 집회시설(전시장 및 동․식물원 제외),\n종교시설(단, 상업지역 제외)\n- 3미터 이상\n▪ 다중이용건축물(단, 상업지역 제외)\n- 4미터 이상\n▪ 공동주택(단, 상업지역 제외)\n- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n▪ 다가구주택(단, 상업지역 제외)\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설\n▪ 그 밖의 건축물\n- 1미터 이상\n- 2미터 이상\n- 2미터 이상\n- 5미터 이상\n- 5미터 이상\n- 0.5미터 이상',
})
