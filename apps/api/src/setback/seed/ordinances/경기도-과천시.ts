import {
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 과천시 건축 조례 제28조, 별표 2. 2026-12-25 법제처 원문(2026-11-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 과천시',
  sourceTitle: '과천시 건축 조례',
  sourceArticle: '제28조, 별표 2',
  officialId: '2188371',
  promulgationNo: '2210',
  effectiveFrom: '2026-11-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188371',
  items: [
    {
      key: '제1호항목 1번째',
      boundary: '건축선',
      facilityText:
        '▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률에의한 산업단지는 제외)',
      criteriaText: '- 3m(준공업지역에서 건축하는 경우에는 1.5m) 이상',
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
        '▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률에의한 산업단지는 제외)',
      criteriaText: '- 3m(준공업지역에서 건축하는 경우에는 1.5m) 이상',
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
        '▪ 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설',
      criteriaText: '- 3m 이상',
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
      facilityText:
        '▪다중이용 건축물(5,000제곱미터 이상)\n-문화및집회시설(전시장,동식물원제외)\n- 종교시설, 판매시설, 운수실설, 의료시설중 종합병원 또는 관광숙박시설\n- 16층 이상인 건축물',
      criteriaText: '- 3m',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '운수시설',
            '종합병원',
            '관광숙박시설',
          ],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호항목 5번째',
      boundary: '건축선',
      facilityText: '▪공동주택',
      criteriaText:
        '- 아파트 6m 이상(다만, 처마에서 5.5미터 이상)\n- 연립 2m 이상(다만, 처마에서 1.5미터 이상)\n- 다세대주택 1.5m 이상(다만, 처마에서 1미터 이상)',
      rules: [
        {uses: ['아파트'], distanceM: '6', measuredFrom: '외벽선'},
        {uses: ['아파트'], distanceM: '5.5', measuredFrom: '처마선'},
        {uses: ['연립주택'], distanceM: '2', measuredFrom: '외벽선'},
        {uses: ['연립주택'], distanceM: '1.5', measuredFrom: '처마선'},
        {uses: ['다세대주택'], distanceM: '1.5', measuredFrom: '외벽선'},
        {uses: ['다세대주택'], distanceM: '1', measuredFrom: '처마선'},
      ],
    },
    {
      key: '제1호항목 6번째',
      boundary: '건축선',
      facilityText: '▪ 기타 건축물',
      criteriaText: '- 1m이상(다만, 처마에서 0.5미터 이상)',
      rules: [
        {isFallback: true, distanceM: '1', measuredFrom: '외벽선'},
        {isFallback: true, distanceM: '0.5', measuredFrom: '처마선'},
      ],
    },
    {
      key: '제2호항목 1번째',
      boundary: '인접대지경계선',
      facilityText: '▪ 전용주거지역 (공동주택제외)',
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
      key: '제2호항목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)',
      criteriaText: '- 1.5m\n(준공업지역에서건축하는 경우에는 1m) 이상',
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
      key: '제2호항목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동․식물원 제외)및 종교시설\n단, 상업지역에 건축하는 건축물 및 건축조례 제28조(맞벽) 건축 적용 대상은 제외',
      criteriaText: '- 2m이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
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
      key: '제2호항목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '▪ 다중이용 건축물(5,000제곱미터 이상)\n-문화및집회시설(전시장,동식물원제외)\n- 종교시설, 판매시설, 운수실설, 의료시설중 종합병원 또는 관광숙박시설\n- 16층 이상인 건축물\n단, 상업지역에 건축하는 건축물제외',
      criteriaText: '- 2m',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '운수시설',
            '종합병원',
            '관광숙박시설',
          ],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호항목 5번째',
      boundary: '인접대지경계선',
      facilityText: '▪공동주택(상업지역에 건축하는 공동주택 제외)',
      criteriaText:
        '- 아파트 4m 이상(다만, 처마에서 3.5미터 이상)\n- 연립주택 2m 이상(다만, 처마에서 1.5미터 이상)\n- 다세대주택 1m 이상(다만, 처마에서 0.5미터 이상)',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
          measuredFrom: '외벽선',
        },
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
          measuredFrom: '외벽선',
        },
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호항목 6번째',
      boundary: '인접대지경계선',
      facilityText: '▪ 기타 건축물',
      criteriaText: '- 0.5m 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제28조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 2와 같다. <개정 2015.2.26.>\n[별표 2] (개정 2015.2.26)\n대지안의 공지기준\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률에의한 산업단지는 제외)\n- 3m(준공업지역에서 건축하는 경우에는 1.5m) 이상\n▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률에의한 산업단지는 제외)\n- 3m(준공업지역에서 건축하는 경우에는 1.5m) 이상\n▪ 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설\n- 3m 이상\n▪다중이용 건축물(5,000제곱미터 이상)\n-문화및집회시설(전시장,동식물원제외)\n- 종교시설, 판매시설, 운수실설, 의료시설중 종합병원 또는 관광숙박시설\n- 16층 이상인 건축물\n- 3m\n▪공동주택\n- 아파트 6m 이상(다만, 처마에서 5.5미터 이상)\n- 연립 2m 이상(다만, 처마에서 1.5미터 이상)\n- 다세대주택 1.5m 이상(다만, 처마에서 1미터 이상)\n▪ 기타 건축물\n- 1m이상(다만, 처마에서 0.5미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축 기준\n▪ 전용주거지역 (공동주택제외)\n- 1m 이상\n▪ 당해용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지는 제외)\n- 1.5m\n(준공업지역에서건축하는 경우에는 1m) 이상\n▪ 당해용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동․식물원 제외)및 종교시설\n단, 상업지역에 건축하는 건축물 및 건축조례 제28조(맞벽) 건축 적용 대상은 제외\n- 2m이상\n▪ 다중이용 건축물(5,000제곱미터 이상)\n-문화및집회시설(전시장,동식물원제외)\n- 종교시설, 판매시설, 운수실설, 의료시설중 종합병원 또는 관광숙박시설\n- 16층 이상인 건축물\n단, 상업지역에 건축하는 건축물제외\n- 2m\n▪공동주택(상업지역에 건축하는 공동주택 제외)\n- 아파트 4m 이상(다만, 처마에서 3.5미터 이상)\n- 연립주택 2m 이상(다만, 처마에서 1.5미터 이상)\n- 다세대주택 1m 이상(다만, 처마에서 0.5미터 이상)\n▪ 기타 건축물\n- 0.5m 이상',
})
