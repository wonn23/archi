import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 나주시 건축 조례 제40조, 별표 2. 2026-12-25 법제처 원문(2026-03-03 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 나주시',
  sourceTitle: '나주시 건축 조례',
  sourceArticle: '제40조, 별표 2',
  officialId: '2113941',
  promulgationNo: '2430',
  effectiveFrom: '2026-03-03',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2113941',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반 공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '․3미터 이상',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설 중 종합병원',
      criteriaText: '․3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '․아파트: 6미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 그 밖의 건축물',
      criteriaText:
        '․연면적 5천 제곱미터 이상인 건축물: 3미터 이상(대지가 2 이상의 도로에 접할 경우 가장 넓은 도로만 적용)\n․장례시설: 6미터 이상\n․한옥: 외벽선 1미터 이상',
      rules: [
        {
          minFloorAreaSqm: '5000',
          isFallback: true,
          distanceM: '3',
          notes: [
            '대지가 2 이상의 도로에 접하면 가장 넓은 도로에만 적용합니다.',
          ],
        },
        {uses: ['장례식장'], distanceM: '6'},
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
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText:
        '․1미터 이상 (한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에관한법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역: 1미터 이상\n․준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '․ 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설 중 종합병원',
      criteriaText: '․1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설', '종합병원'],
          minFloorAreaSqm: '5000',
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
        '․아파트: 3미터 이상\n․연립주택: 2미터 이상\n․다세대주택: 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖의 건축물',
      criteriaText:
        '․연면적 5천 제곱미터 이상: 1미터 이상\n․장례시설: 3미터 이상\n․한옥: 처마선 0.5미터 이상, 외벽선 1미터 이상',
      rules: [
        {minFloorAreaSqm: '5000', isFallback: true, distanceM: '1'},
        {uses: ['장례식장'], distanceM: '3'},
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
      ],
    },
  ],
  sourceText:
    '제40조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다.\n[별표 2] <개정 2020. 11. 18.>\n대지안의 공지 기준(제40조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 및 창고(전용공업지역 및 일반 공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역: 1.5미터 이상\n․준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n․3미터 이상\n다. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설 중 종합병원\n․3미터 이상\n라. 공동주택\n․아파트: 6미터 이상\n․연립주택: 3미터 이상\n․다세대주택: 2미터 이상\n마. 그 밖의 건축물\n․연면적 5천 제곱미터 이상인 건축물: 3미터 이상(대지가 2 이상의 도로에 접할 경우 가장 넓은 도로만 적용)\n․장례시설: 6미터 이상\n․한옥: 외벽선 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․1미터 이상 (한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에관한법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역: 1미터 이상\n․준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n․ 1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 5,000제곱미터 이상인 운수시설, 의료시설 중 종합병원\n․1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n․아파트: 3미터 이상\n․연립주택: 2미터 이상\n․다세대주택: 1.5미터 이상\n바. 그 밖의 건축물\n․연면적 5천 제곱미터 이상: 1미터 이상\n․장례시설: 3미터 이상\n․한옥: 처마선 0.5미터 이상, 외벽선 1미터 이상\n가. 다만, 지구단위계획 등 관계 법령에 따라 대지 안의 공지에 관한 규정이 있는 경우에는 그에 따른다.\n나. 비고\n1) 제1호에 해당하는 건축물(영 별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n2) 제2호에 따른 건축물의 부속용도(85제곱미터이하에 한함)에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 2분의 1까지 완화하여 적용할 수 있다. 다만, 최소 0.5미터 이상은 띄워야 한다.',
})
