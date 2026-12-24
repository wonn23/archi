import {
  applies,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 성주군 건축조례 제30조, 별표 2. 2026-12-25 법제처 원문(2025-10-02 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 성주군',
  sourceTitle: '성주군 건축조례',
  sourceArticle: '제30조, 별표 2',
  officialId: '2077865',
  promulgationNo: '2599',
  effectiveFrom: '2025-10-02',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2077865',
  items: [
    {
      key: '제1호가목 1번째',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호가목 2번째',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목 1번째',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역',
      criteriaText: '1.5미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호나목 2번째',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '3미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000 제곱미터 이상인 판매시설. 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설\n전지역',
      criteriaText: '4.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '4.5',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용 건축물\n전지역',
      criteriaText: '3미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '3',
        }),
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n아파트',
      criteriaText: '4미터 이상',
      rules: [{uses: ['아파트'], distanceM: '4'}],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n연립주택',
      criteriaText: '2미터 이상',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마. 공동주택\n다세대주택',
      criteriaText: '1.5미터 이상',
      rules: [{uses: ['다세대주택'], distanceM: '1.5'}],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물이란 가~마에 적용되는 건축물을 제외한 바닥면적의 합계가 1,000제곱미터 이상인 건축물',
      criteriaText:
        '주거지역과 상업지역 : 3미터 이상\n(2개면이 도로에 접한 경우 주도로에서\n3미터 이상, 한옥의 경우에는 처마선\n1미터 이상, 외벽선 1.5미터 이상)',
      rules: [
        {
          minFloorAreaSqm: '1000',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          isFallback: true,
          distanceM: '3',
          notes: ['2면 이상의 도로에 접하면 주도로에서 띄웁니다.'],
        },
        {
          minFloorAreaSqm: '1000',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          minFloorAreaSqm: '1000',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        '1미터 이상(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)',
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
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호나목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n준 공업지역',
      criteriaText: '1미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n준 공업지역\n외의 지역',
      criteriaText: '2미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용 건축물',
      criteriaText: '1.5미터 이상',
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
      key: '제2호마목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n아파트',
      criteriaText: '4미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
      ],
    },
    {
      key: '제2호마목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n연립주택',
      criteriaText: '2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호마목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n다세대주택',
      criteriaText: '1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물이란 다중주택 및 다가구주택(5가구이상), 해당 용도로 쓰는 바닥면적의 합계가 200제곱 미터 이상인 위험물 저장 및 처리시설',
      criteriaText:
        '- 1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽 1.5미터 이상)',
      rules: [
        {uses: ['다중주택'], distanceM: '1'},
        {
          uses: ['다가구주택'],
          conditions: [applies('기타', '5가구 이상')],
          distanceM: '1',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          minFloorAreaSqm: '200',
          distanceM: '1',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제30조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에는 건축선 및 인접대지 경계선(대지와 대지 사이에 공원, 철도, 하천, 공공공지, 녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표2와 같다.\n[별표 2] <개정 2016.11.10., 2018.4.9.>\n대지안의 공지 기준(제30조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n구 분\n건축물의 각 부분으로\n부터 띄어야 할 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 공장을 제외한다)\n준 공업지역\n1.5미터 이상\n준 공업지역\n외의 지역\n3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 『산업입지 및 개발에 관한 법률』에 따른 산업단지에서 건축하는 창고를 제외한다)\n준 공업지역\n1.5미터 이상\n준 공업지역\n외의 지역\n3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000 제곱미터 이상인 판매시설. 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동‧식물원을 제외한다) 및 종교시설\n전지역\n4.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용 건축물\n전지역\n3미터 이상\n마. 공동주택\n아파트\n4미터 이상\n연립주택\n2미터 이상\n다세대주택\n1.5미터 이상\n바. 그 밖에 건축조례로 정하는 건축물이란 가~마에 적용되는 건축물을 제외한 바닥면적의 합계가 1,000제곱미터 이상인 건축물\n주거지역과 상업지역 : 3미터 이상\n(2개면이 도로에 접한 경우 주도로에서\n3미터 이상, 한옥의 경우에는 처마선\n1미터 이상, 외벽선 1.5미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n구 분\n건축물의 각 부분으로\n부터 띄어야 할 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n1미터 이상(한옥의 경우에는 처마선 1미터 이상, 외벽선 1.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n준 공업지역\n1미터 이상\n준 공업지역\n외의 지역\n2미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용 건축물\n1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n아파트\n4미터 이상\n연립주택\n2미터 이상\n다세대주택\n1.5미터 이상\n바. 그 밖에 건축조례로 정하는 건축물이란 다중주택 및 다가구주택(5가구이상), 해당 용도로 쓰는 바닥면적의 합계가 200제곱 미터 이상인 위험물 저장 및 처리시설\n- 1미터 이상\n(한옥의 경우에는 처마선 1미터 이상, 외벽 1.5미터 이상)\n비고 영 별표2 비고 3)에 따른 건축조례로 정하는 바란 제1호에 따른 건축물의 부속용도에 해당 하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준의 2분의 1로 완화하여 적용한다. 다만, 최소 0.5미터 이상은 띄어야 한다.',
})
