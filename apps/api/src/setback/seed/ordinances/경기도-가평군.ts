import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 가평군 건축 조례 제34조, 별표 3. 2026-12-25 법제처 원문(2026-04-20 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 가평군',
  sourceTitle: '가평군 건축 조례',
  sourceArticle: '제34조, 별표 3',
  officialId: '2124589',
  promulgationNo: '3357',
  effectiveFrom: '2026-04-20',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2124589',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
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
      facilityText: '라. 영 제2조 제17호에서 정하는 다중이용 건축물',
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
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 위험물저장 및 처리시설, 자동차관련시설, 분뇨 및 쓰레기처리시설, 묘지관련시설',
      criteriaText: '- 2미터 이상',
      rules: [
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 그 밖에 건축물',
      criteriaText:
        '- 한옥 : 처마선0.5m이상, 외벽선 1m이상\n- 폭 15미터 이상의 도로에 접하는 경우-\n1미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          conditions: [applies('도로접면', '너비 15m 이상 도로')],
          isFallback: true,
          distanceM: '1',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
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
      facilityText: '라. 영 제2조 제17호에서 정하는 다중이용 건축물',
      criteriaText: '- 1.5미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
        {conditions: [floorsFrom(16)], distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 위험물저장 및 처리시설, 자동차관련시설, 분뇨 및 쓰레기처리시설, 묘지관련시설',
      criteriaText: '- 1미터 이상',
      rules: [
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물',
      criteriaText: '- 0.5미터 이상\n(한옥 : 처마선0.5m이상, 외벽선 1m이상)',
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
    '제34조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다.<개정 2014.4.18.>\n[별표 3] 대지 안의 공지 기준(제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n- 3미터 이상\n라. 영 제2조 제17호에서 정하는 다중이용 건축물\n- 3미터 이상\n마. 공동주택\n- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n바. 위험물저장 및 처리시설, 자동차관련시설, 분뇨 및 쓰레기처리시설, 묘지관련시설\n- 2미터 이상\n사. 그 밖에 건축물\n- 한옥 : 처마선0.5m이상, 외벽선 1m이상\n- 폭 15미터 이상의 도로에 접하는 경우-\n1미터 이상\n※ 각항 규정을 적용함에 있어 “도로”라 함은 도시계획(예정도로포함)도로 또는 실제 개설되어 통행에 사용되고 있는 도로를 말한다.(지적법상 도로이나 실제 도로로서 통행에 사용되지 않는 도로는 적용하지 아니한다.)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n- 1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n- 1.5미터 이상\n라. 영 제2조 제17호에서 정하는 다중이용 건축물\n- 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n- 아파트 : 4미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n바. 위험물저장 및 처리시설, 자동차관련시설, 분뇨 및 쓰레기처리시설, 묘지관련시설\n- 1미터 이상\n사. 그 밖에 건축물\n- 0.5미터 이상\n(한옥 : 처마선0.5m이상, 외벽선 1m이상)',
})
