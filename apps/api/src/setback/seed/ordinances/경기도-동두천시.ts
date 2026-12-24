import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 동두천시 건축 조례 제28조, 별표 3. 2026-12-25 법제처 원문(2026-05-06 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 동두천시',
  sourceTitle: '동두천시 건축 조례',
  sourceArticle: '제28조, 별표 3',
  officialId: '2127711',
  promulgationNo: '2635',
  effectiveFrom: '2026-05-06',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2127711',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '• 준공업지역: 1.5미터 이상\n(부속용도는 1미터 이상)\n• 준공업지역외의 지역: 3미터 이상\n(부속용도는 1.5미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: [
              '부속용도는 준공업지역에서 1m, 그 밖의 지역에서 1.5m 이상 띄웁니다.',
            ],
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
        '• 준공업지역: 1.5미터 이상\n(부속용도는 1미터 이상)\n• 준공업지역외의 지역: 3미터 이상\n(부속용도는 1.5미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: [
              '부속용도는 준공업지역에서 1m, 그 밖의 지역에서 1.5m 이상 띄웁니다.',
            ],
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '• 3미터 이상\n(부속용도는 2미터 이상)',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
          notes: ['부속용도는 2m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 영 제2조제17호에서 정하는 다중이용건축물',
      criteriaText: '• 3미터 이상\n(부속용도는 2미터 이상)',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: ['부속용도는 2m 이상 띄웁니다.'],
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: ['부속용도는 2m 이상 띄웁니다.'],
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
          notes: ['부속용도는 2m 이상 띄웁니다.'],
        },
        {
          conditions: [floorsFrom(16)],
          distanceM: '3',
          notes: ['부속용도는 2m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '• 아파트: 3미터 이상\n• 연립주택: 2미터 이상\n• 다세대주택: 1미터 이상',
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
        '바. 그 밖에 조례로 정하는 건축물로서 소음·진동 및 위험성이 있는 건축물 등',
      criteriaText:
        '• 동물및식물관련시설 중 축사·가축시설(다만, 창고는 제외한다)·도축장·도계장: 1미터 이상\n• 위락시설, 위험물저장및처리시설, 자동차관련시설(주차장, 매매장은 제외한다), 자원순환관련시설: 2미터 이상(다만, 상업지역은 제외한다)\n• 정신병원, 격리병원: 6미터 이상\n• 묘지관련시설 및 장례시설: 6미터 이상\n• 한옥: 처마선 2미터 이하, 외벽선 1미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '축사 또는 가축시설(창고 제외)')],
          distanceM: '1',
        },
        {uses: ['도축장', '도계장'], distanceM: '1'},
        {
          uses: ['위락시설', '위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '주차장 또는 매매장')],
          distanceM: '2',
        },
        {uses: ['정신병원', '격리병원'], distanceM: '6'},
        {uses: ['묘지 관련 시설', '장례식장'], distanceM: '6'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에서 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        '• 1미터 이상\n(다만, 한옥은 처마선 2미터 이하, 외벽선 1미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '• 준공업지역: 1미터 이상\n• 준공업지역외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에서 건축하는 건축물로서 해당 용도로 쓴느 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '• 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '• 아파트: 4미터 이상\n• 연립주택: 2미터 이상\n• 다세대주택\n- 개구부가 있는 곳: 2미터 이상\n- 개구부가 없는 곳: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [applies('기타', '개구부가 있는 곳')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [excludes('기타', '개구부가 있는 곳')],
          distanceM: '1',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 조례로 정한는 건축물로서 소음·진동 및 위험성이 있는 건축물 등',
      criteriaText:
        '• 동물및식물관련시설 중 가축시설(창고는 제외한다)·도축장·도계장: 1미터 이상\n• 위락시설, 위험물저장및처리시설,자동차관련시설(주차장, 매매장은 제외한다), 자원순환관련시설: 2미터 이상(다만, 상업지역은 제외한다)\n• 정신병원 및 격리병원: 6미터 이상\n• 묘지관련시설 및 장례시설: 6미터 이상\n• 기타건축물 0.5미터 이상\n• 한옥: 처마선 2미터 이상, 외벽선 1미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '가축시설(창고 제외)')],
          distanceM: '1',
        },
        {uses: ['도축장', '도계장'], distanceM: '1'},
        {
          uses: ['위락시설', '위험물 저장 및 처리 시설', '자원순환 관련 시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '주차장 또는 매매장')],
          distanceM: '2',
        },
        {uses: ['정신병원', '격리병원'], distanceM: '6'},
        {uses: ['묘지 관련 시설', '장례식장'], distanceM: '6'},
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제28조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다.[전문개정 2026. 5. 6.]\n[별표 3] <신설 2026. 5. 6.>\n대지안의 공지 기준(제28조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n• 준공업지역: 1.5미터 이상\n(부속용도는 1미터 이상)\n• 준공업지역외의 지역: 3미터 이상\n(부속용도는 1.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n• 준공업지역: 1.5미터 이상\n(부속용도는 1미터 이상)\n• 준공업지역외의 지역: 3미터 이상\n(부속용도는 1.5미터 이상)\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n• 3미터 이상\n(부속용도는 2미터 이상)\n라. 영 제2조제17호에서 정하는 다중이용건축물\n• 3미터 이상\n(부속용도는 2미터 이상)\n마. 공동주택\n• 아파트: 3미터 이상\n• 연립주택: 2미터 이상\n• 다세대주택: 1미터 이상\n바. 그 밖에 조례로 정하는 건축물로서 소음·진동 및 위험성이 있는 건축물 등\n• 동물및식물관련시설 중 축사·가축시설(다만, 창고는 제외한다)·도축장·도계장: 1미터 이상\n• 위락시설, 위험물저장및처리시설, 자동차관련시설(주차장, 매매장은 제외한다), 자원순환관련시설: 2미터 이상(다만, 상업지역은 제외한다)\n• 정신병원, 격리병원: 6미터 이상\n• 묘지관련시설 및 장례시설: 6미터 이상\n• 한옥: 처마선 2미터 이하, 외벽선 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에서 건축하는 건축물(공동주택은 제외한다)\n• 1미터 이상\n(다만, 한옥은 처마선 2미터 이하, 외벽선 1미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n• 준공업지역: 1미터 이상\n• 준공업지역외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에서 건축하는 건축물로서 해당 용도로 쓴느 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n• 2미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n• 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n• 아파트: 4미터 이상\n• 연립주택: 2미터 이상\n• 다세대주택\n- 개구부가 있는 곳: 2미터 이상\n- 개구부가 없는 곳: 1미터 이상\n바. 그 밖에 조례로 정한는 건축물로서 소음·진동 및 위험성이 있는 건축물 등\n• 동물및식물관련시설 중 가축시설(창고는 제외한다)·도축장·도계장: 1미터 이상\n• 위락시설, 위험물저장및처리시설,자동차관련시설(주차장, 매매장은 제외한다), 자원순환관련시설: 2미터 이상(다만, 상업지역은 제외한다)\n• 정신병원 및 격리병원: 6미터 이상\n• 묘지관련시설 및 장례시설: 6미터 이상\n• 기타건축물 0.5미터 이상\n• 한옥: 처마선 2미터 이상, 외벽선 1미터 이상\n비고\n1) 제1호 및 제2호 관련, 생연·송내택지개발지역은 지구단위계획을 준용한다.',
})
