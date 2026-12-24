import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 함안군 건축 조례 제30조, 별표 2. 2026-12-25 법제처 원문(2025-05-07 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 함안군',
  sourceTitle: '함안군 건축 조례',
  sourceArticle: '제30조, 별표 2',
  officialId: '2034609',
  promulgationNo: '2946',
  effectiveFrom: '2025-05-07',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2034609',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 공장(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장을 제외\n한다)',
      criteriaText:
        '- 준공업지역 : 1.5 미터 이상\n- 준공업지역 외의 지역 :\n3 미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 창고(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 창고를 제외\n한다)',
      criteriaText:
        '- 준공업지역 : 1.5 미터 이상\n- 준공업지역 외의 지역 :\n3 미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱\n미터 이상인 판매시설, 숙박시설(일반숙박시설\n은 제외한다), 문화 및 집회시설 (전시장 및 동\n․식물원은 제외 한다) 및 종교시설',
      criteriaText: '- 3 미터 이상',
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
      facilityText: '라. 건축법시행령 제2조제17호 규정에 의한 다중\n이용건축물',
      criteriaText: '- 3 미터 이상',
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
        '- 아파트 : 4 미터 이상\n- 연립 : 3 미터 이상\n- 다세대주택 : 2 미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 한옥',
      criteriaText: '- 처마선 1 미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 상기 이외의 건축물로서 연면적 500제곱미터\n이상인 건축물(상업지역에서 건축하는 건축물은\n제외한다)',
      criteriaText: '- 1 미터 이상',
      rules: [
        {
          minFloorAreaSqm: '500',
          excludedZones: COMMERCIAL_ZONES,
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은\n제외한다)',
      criteriaText:
        '- 1 미터 이상(한옥의 경우에는 처마선 0.5 미터 이상, 외벽선 1 미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 공장(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」에\n따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1 미터 이상\n- 준공업지역 외의 지역 :\n1.5 미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱\n미터 이상인 판매시설, 숙박시설(일반숙박시설은\n제외한다), 문화 및 집회시설(전시장 및 동․식물원\n은 제외한다),종교시설. 다만, 상업지역에서 건축\n하는 건축물은 제외한다.',
      criteriaText: '- 1.5 미터이상',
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
        '라. 건축법시행령 제2조제17호 규정에 의한 다중\n이용건축물(상업지역에 건축하는 건축물로 스프링클러나 그 밖에 이와 비슷한 자동식 소화 설비를 설치한 건축물은 제외한다)',
      criteriaText: '- 1.5 미터 이상',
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
        '마. 공동주택(상업지역에서 건축하는 공동주택으로서\n스프링클러나 그 밖에 이와 비슷한 자동식\n소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '- 아파트 : 4 미터 이상\n- 연립주택 : 2 미터 이상\n- 다세대주택 : 1 미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 의료시설, 위험물저장 및 처리시설, 자동차관련\n시설, 자원순환 관련시설, 묘지관련시설\n(근린생활시설에 해당하는 건축물은 제외한다)',
      criteriaText:
        '- 의료시설, 위험물 저장 및\n처리시설 : 2미터 이상\n- 그 외의 시설 : 1 미터 이상',
      rules: [
        {uses: ['의료시설', '위험물 저장 및 처리 시설'], distanceM: '2'},
        {
          uses: ['자동차 관련 시설', '자원순환 관련 시설', '묘지 관련 시설'],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 한옥',
      criteriaText: '- 처마선 1 미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
      ],
    },
  ],
  sourceText:
    '제30조(대지안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에는 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다. 다만, 해당 주된 건축물의 부속용도로 쓰이는 영 제2조제12호의 부속건축물은 건축선으로부터 최소 0.5미터 이상을 띄어야 한다.<개정 2010.4.2., 2016.11.14.> <본문 전문개정 및 단서 개정 2023. 12. 26.>1. 삭제 <2023. 12. 26.>2. 삭제 <2023. 12. 26.>\n② 복합용도 건축물의 띄어야 하는 거리는 각각 적용한다. 다만, 둘 이상의 용도를 하나의 층에 설치할 경우에는 가장 큰 것의 거리를 적용한다. <신설 2016.11.14>\n【별표 2】 <개정 2018.12.21.>\n대지안의 공지(제30조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 공장(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 공장을 제외\n한다)\n- 준공업지역 : 1.5 미터 이상\n- 준공업지역 외의 지역 :\n3 미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 창고(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」\n에 따른 산업단지에서 건축하는 창고를 제외\n한다)\n- 준공업지역 : 1.5 미터 이상\n- 준공업지역 외의 지역 :\n3 미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱\n미터 이상인 판매시설, 숙박시설(일반숙박시설\n은 제외한다), 문화 및 집회시설 (전시장 및 동\n․식물원은 제외 한다) 및 종교시설\n- 3 미터 이상\n라. 건축법시행령 제2조제17호 규정에 의한 다중\n이용건축물\n- 3 미터 이상\n마. 공동주택\n- 아파트 : 4 미터 이상\n- 연립 : 3 미터 이상\n- 다세대주택 : 2 미터 이상\n바. 한옥\n- 처마선 1 미터 이상\n사. 상기 이외의 건축물로서 연면적 500제곱미터\n이상인 건축물(상업지역에서 건축하는 건축물은\n제외한다)\n- 1 미터 이상\n대 상 건 축 물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은\n제외한다)\n- 1 미터 이상(한옥의 경우에는 처마선 0.5 미터 이상, 외벽선 1 미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱\n미터 이상인 공장(전용공업지역 및 일반공업\n지역 또는「산업입지 및 개발에 관한 법률」에\n따른 산업단지에서 건축하는 공장은 제외한다)\n- 준공업지역 : 1 미터 이상\n- 준공업지역 외의 지역 :\n1.5 미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱\n미터 이상인 판매시설, 숙박시설(일반숙박시설은\n제외한다), 문화 및 집회시설(전시장 및 동․식물원\n은 제외한다),종교시설. 다만, 상업지역에서 건축\n하는 건축물은 제외한다.\n- 1.5 미터이상\n라. 건축법시행령 제2조제17호 규정에 의한 다중\n이용건축물(상업지역에 건축하는 건축물로 스프링클러나 그 밖에 이와 비슷한 자동식 소화 설비를 설치한 건축물은 제외한다)\n- 1.5 미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택으로서\n스프링클러나 그 밖에 이와 비슷한 자동식\n소화설비를 설치한 공동주택은 제외한다)\n- 아파트 : 4 미터 이상\n- 연립주택 : 2 미터 이상\n- 다세대주택 : 1 미터 이상\n바. 의료시설, 위험물저장 및 처리시설, 자동차관련\n시설, 자원순환 관련시설, 묘지관련시설\n(근린생활시설에 해당하는 건축물은 제외한다)\n- 의료시설, 위험물 저장 및\n처리시설 : 2미터 이상\n- 그 외의 시설 : 1 미터 이상\n사. 한옥\n- 처마선 1 미터 이상',
})
