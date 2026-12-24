import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 하동군 건축 조례 제25조, 별표 3. 2026-12-25 법제처 원문(2026-11-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 하동군',
  sourceTitle: '하동군 건축 조례',
  sourceArticle: '제25조, 별표 3',
  officialId: '2183929',
  promulgationNo: '2775',
  effectiveFrom: '2026-11-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2183929',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 3미터 이상\nㆍ 준공업지역 외의 지역 :\n4미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '3',
          '4',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 2미터 이상\nㆍ 준공업지역 외의 지역 :\n3미터 이상',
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
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)',
      criteriaText: 'ㆍ 3미터 이상',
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
        'ㆍ 아파트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상 건축물로서 위험물저장 및 처리시설 또는 자동차관련시설',
      criteriaText: 'ㆍ 1미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자동차 관련 시설'],
          minFloorAreaSqm: '200',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2, 같은 법 시행령 제31조의2에 따라 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물',
      criteriaText:
        'ㆍ 대지가 도로와 3면 이상을\n접하는 경우 : 1.5미터 이상\nㆍ 대지가 도로와 2면 이하로\n접하는 경우 : 2미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies(
              '별도대상',
              '시장정비사업 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: 'ㆍ 1미터 이상',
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
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ 준공업지역 : 2미터 이상\nㆍ 준공업지역 외의 지역 :\n2미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '2',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: 'ㆍ 2미터 이상',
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
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)',
      criteriaText: 'ㆍ 3미터 이상',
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
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        'ㆍ 아파트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1.5미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상 건축물로서 위험물저장 및 처리시설 또는 자동차관련시설',
      criteriaText: 'ㆍ 1미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설', '자동차 관련 시설'],
          minFloorAreaSqm: '200',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2, 같은 법 시행령 제31조의2에 따라 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물',
      criteriaText: 'ㆍ 1미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제25조(대지 안의 공지) 법 제58조 및 영 제80조의2의 규정에 따라 건축물을 건축하거나 용도변경을 하는 경우에 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3에서 정하는 바에 따른다. <개정 2009.4.15., 2016.12.23., 2020.5.15>\n[별표 3]\n대지안의 공지기준(제25조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n(복합용도일 경우 강화기준으로 적용하며 지구단위계획 수립지역 내에는 지구단위계획에 따른다.)\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ 준공업지역 : 3미터 이상\nㆍ 준공업지역 외의 지역 :\n4미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ 준공업지역 : 2미터 이상\nㆍ 준공업지역 외의 지역 :\n3미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ 3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)\nㆍ 3미터 이상\n마. 공동주택\nㆍ 아파트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 2미터 이상\n바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상 건축물로서 위험물저장 및 처리시설 또는 자동차관련시설\nㆍ 1미터 이상\n사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2, 같은 법 시행령 제31조의2에 따라 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물\nㆍ 대지가 도로와 3면 이상을\n접하는 경우 : 1.5미터 이상\nㆍ 대지가 도로와 2면 이하로\n접하는 경우 : 2미터 이상\n(비고) 제1호에 따른 건축물의 부속용도에 해당하는 건축물(바닥면적의 합계가 50 제곱미터 미만인 것에 한한다)에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 2분의 1로 완화하여 적용할 수 있다. 다만, 최소 0.5미터 이상은 띄어야 한다.\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n(복합용도일 경우 강화기준으로 적용하며 지구단위계획 수립지역 내에는 지구단위계획에 따른다.)\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ 1미터 이상\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ 준공업지역 : 2미터 이상\nㆍ 준공업지역 외의 지역 :\n2미터 이상\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙을 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\nㆍ 2미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 위락시설중 주점영업, 의료시설(종합병원ㆍ한방병원 및 요양병원에 한한다)\nㆍ 3미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\nㆍ 아파트 : 4미터 이상\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1.5미터 이상\n바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상 건축물로서 위험물저장 및 처리시설 또는 자동차관련시설\nㆍ 1미터 이상\n사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2, 같은 법 시행령 제31조의2에 따라 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장정비사업으로 시행하는 상가건물\nㆍ 1미터 이상',
})
