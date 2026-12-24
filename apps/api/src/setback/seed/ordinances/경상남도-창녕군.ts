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

/** 창녕군 건축 조례 제33조, 별표 2. 2026-12-25 법제처 원문(2025-12-18 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 창녕군',
  sourceTitle: '창녕군 건축 조례',
  sourceArticle: '제33조, 별표 2',
  officialId: '2093825',
  promulgationNo: '2914',
  effectiveFrom: '2025-12-18',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2093825',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터\n이상',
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
        '나. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터\n이상',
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
        '다. 해당용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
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
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설(종합병원․한방병원․ 및 요양병원에 한한다)',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '한방병원')],
          distanceM: '3',
        },
        {
          uses: ['위락시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '주점영업')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아 파 트 : 3미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 상기 이외의 건축물(단독주택 및 제1종 근린생활시설, 제2종 근린생활시설을 제외한다)',
      criteriaText: '- 1미터 이상',
      rules: [
        {
          excludedUses: [
            '단독주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외 한다)',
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
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른\n산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1 미터 이상\n- 준공업지역 외의 지역 : 1. 5미터\n이상',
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
        '다. 해당용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장및 동․식물원을 제외한다), 종교시설. 다만, 상업지역에서 건축하는\n건축물을 제외한다.',
      criteriaText: '- 1.5미터이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용 되는 바닥면적의 합계가 1천 제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설 (종합병원․한방병원․및 요양병원에 한한다)',
      criteriaText: '- 1.5 미터 이상',
      rules: [
        {
          uses: ['교육연구시설', '종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['종합병원', '요양병원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '한방병원')],
          distanceM: '1.5',
        },
        {
          uses: ['위락시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '주점영업')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외 한다)',
      criteriaText:
        '- 아 파 트 : 3미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 상기 이외의 건축물(상업지역에서 건축하는 건축물을\n제외한다)',
      criteriaText: '- 0.5미터 이상',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
      ],
    },
  ],
  sourceText:
    '제33조(대지 안의 공지)\n① 법 제58조 및 영 제80조2에 따라 건축물을 건축하거나 용도 변경할 때에는 건축선 및 인접 대지경계선으로부터 띄워야 하는 거리의 기준은 다음 각 호와 같다.<신설 2006. 12. 7.><개정 2015.4.3.>\n1. 건축선으로부터 건축물까지 띄어야 하는 거리(별표 2 제1호 참조)\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리(별표 2 제2호 참조)\n② 제1항의 규정을 적용함에 있어 담장, 연면적 33제곱미터 이하인 별동의 부속건축물의 증축의 경우는 제외한다.\n[별표 2] <개정 2015.10.30. , 2016.12.30.>\n대지안의 공지기준(제33조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n띄어야 하는 거리\n가. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터\n이상\n나. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터\n이상\n다. 해당용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n- 3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설(종합병원․한방병원․ 및 요양병원에 한한다)\n- 3미터 이상\n마. 공동주택\n- 아 파 트 : 3미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n바. 상기 이외의 건축물(단독주택 및 제1종 근린생활시설, 제2종 근린생활시설을 제외한다)\n- 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외 한다)\n- 1미터 이상\n나. 해당용도로 사용되는 바닥면적의 합계가 500제곱 미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른\n산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1 미터 이상\n- 준공업지역 외의 지역 : 1. 5미터\n이상\n다. 해당용도로 사용되는 바닥면적의 합계가 1천 제곱 미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장및 동․식물원을 제외한다), 종교시설. 다만, 상업지역에서 건축하는\n건축물을 제외한다.\n- 1.5미터이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용 되는 바닥면적의 합계가 1천 제곱미터 이상인 교육연구시설, 위락시설 중 주점영업, 의료시설 (종합병원․한방병원․및 요양병원에 한한다)\n- 1.5 미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외 한다)\n- 아 파 트 : 3미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n바. 상기 이외의 건축물(상업지역에서 건축하는 건축물을\n제외한다)\n- 0.5미터 이상\n사. 가~바목의 부속용도에 해당하는 건축물\n- 주된 용도에서 띄어야 하는 거리 의 2분의 1을 적용\n(최소 0.5미터 이상)\n비고 : <삭제 2015. 4. 3 조례 제2189호>',
})
