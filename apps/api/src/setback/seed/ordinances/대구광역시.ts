import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 대구광역시 건축 조례 제36조, 별표 3. 2026-12-25 법제처 원문(2026-11-12 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '대구광역시',
  sourceTitle: '대구광역시 건축 조례',
  sourceArticle: '제36조, 별표 3',
  officialId: '2181437',
  promulgationNo: '6551',
  effectiveFrom: '2026-11-12',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2181437',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장 및 운전․정비학원을 제외한다), 의료시설(종합병원에 한한다), 운동시설 및 장례식장',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '운동시설', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아파트 3미터 이상\n- 연 립 2미터 이상\n- 다세대주택 1미터 이상',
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
        '바.「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업구역 중 같은 법 시행령 제31조의2제1항에서 정한 지역에서 건축하는 상가건물 중 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설',
      criteriaText:
        '- 건축물의 대지가 도로(「건축법」제2조제1항제11호에 의한 도로를 말한다. 이하 같다)와 3면 이상 접하고 있는 경우 : 1.5미터 이상\n- 건축물의 대지가 도로와 2면 이하 접하고 있는 경우 : 2미터 이상',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies(
              '별도대상',
              '시장정비사업구역의 상가건물(도로와 3면 이상 접함)',
            ),
          ],
          distanceM: '1.5',
        },
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies(
              '별도대상',
              '시장정비사업구역의 상가건물(도로와 2면 이하로 접함)',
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
        '나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1미터 이상\n- 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는건축물을 제외한다.',
      criteriaText: '- 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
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
        '라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 장례식장(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '- 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '- 아파트 3미터 이상\n- 연립 1.5미터 이상\n- 다세대주택 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 다중주택 및 다가구주택(5가구 이상), 고시원(5실 이상)',
      criteriaText: '- 1미터 이상',
      rules: [
        {uses: ['다중주택'], distanceM: '1'},
        {
          uses: ['다가구주택'],
          conditions: [applies('기타', '5가구 이상')],
          distanceM: '1',
        },
        {
          uses: ['다중생활시설'],
          conditions: [applies('기타', '5실 이상')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사.「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업구역 중 같은 법 시행령 제31조의2제1항에서 정한 지역에서 건축하는 상가건물 중 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '- 1미터 이상',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('별도대상', '시장정비사업구역의 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제36조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3]\n대지안의 공지 기준(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n다. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설\n- 3미터 이상\n라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장 및 운전․정비학원을 제외한다), 의료시설(종합병원에 한한다), 운동시설 및 장례식장\n- 3미터 이상\n마. 공동주택\n- 아파트 3미터 이상\n- 연 립 2미터 이상\n- 다세대주택 1미터 이상\n바.「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업구역 중 같은 법 시행령 제31조의2제1항에서 정한 지역에서 건축하는 상가건물 중 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설\n- 건축물의 대지가 도로(「건축법」제2조제1항제11호에 의한 도로를 말한다. 이하 같다)와 3면 이상 접하고 있는 경우 : 1.5미터 이상\n- 건축물의 대지가 도로와 2면 이하 접하고 있는 경우 : 2미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n- 1미터 이상\n나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 의한 산업단지에서 건축하는 공장은 제외한다)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외의 지역 : 1.5미터 이상\n다. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는건축물을 제외한다.\n- 1.5미터 이상\n라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 장례식장(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n- 1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n- 아파트 3미터 이상\n- 연립 1.5미터 이상\n- 다세대주택 1미터 이상\n바. 다중주택 및 다가구주택(5가구 이상), 고시원(5실 이상)\n- 1미터 이상\n사.「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업구역 중 같은 법 시행령 제31조의2제1항에서 정한 지역에서 건축하는 상가건물 중 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n- 1미터 이상',
})
