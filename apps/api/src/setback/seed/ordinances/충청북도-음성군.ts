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
  GENERAL_RESIDENTIAL_ZONES,
  INDUSTRIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 음성군 건축 조례 제30조, 별표 3. 2026-12-25 법제처 원문(2025-10-02 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 음성군',
  sourceTitle: '음성군 건축 조례',
  sourceArticle: '제30조, 별표 3',
  officialId: '2080465',
  promulgationNo: '3084',
  effectiveFrom: '2025-10-02',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2080465',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: 'ㆍ준공업지역: 1.5m 이상\nㆍ준공업지역 외의 지역:\n3m 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지에 건축하는 창고는 제외한다)',
      criteriaText: 'ㆍ준공업지역: 1.5m 이상\nㆍ준공업지역 외의 지역:\n3m 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다) 문화 및 집회시설(전시장 및 동․식물원을 제외) 및 종교시설',
      criteriaText: 'ㆍ3m 이상',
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
        '라. 다중이 이용하는 건축물\n(건축법시행령 제2조 제17호에 의한 다중이용 건축물)',
      criteriaText: 'ㆍ3m 이상',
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
        'ㆍ아파트: 6m 이상\n(부속용도: 3m 이상)\nㆍ연립주택: 2m 이상\nㆍ다세대주택: 1m 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '6',
          notes: ['부속용도는 3m 이상 띄웁니다.'],
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ해당 용도로 쓰는 바닥면적의 합계가\n1,500㎡ 이상인 업무시설 및\n일반숙박시설',
      criteriaText: 'ㆍ2m 이상',
      rules: [
        {
          uses: ['업무시설', '일반숙박시설'],
          minFloorAreaSqm: '1500',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ위험물 저장 및 처리시설',
      criteriaText: 'ㆍ주거지역: 4m 이상\nㆍ주거지역 외의 지역:\n2m 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목 3번째',
      boundary: '건축선',
      facilityText: '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ자동차관련시설',
      criteriaText: 'ㆍ주거지역: 3m 이상\nㆍ주거지역 외의 지역:\n1m 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 4번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ동물 관련시설(식물관련시설 제외)',
      criteriaText: 'ㆍ1m 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 5번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ격리병원, 묘지 관련 시설, 장례시설',
      criteriaText: 'ㆍ6m 이상',
      rules: [
        {uses: ['격리병원', '묘지 관련 시설', '장례식장'], distanceM: '6'},
      ],
    },
    {
      key: '제1호바목 6번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ자원 순환 관련시설',
      criteriaText: 'ㆍ공업지역: 3m 이상\nㆍ공업지역 외의 지역:\n6m 이상',
      rules: [
        {uses: ['자원순환 관련 시설'], zones: INDUSTRIAL_ZONES, distanceM: '3'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: INDUSTRIAL_ZONES,
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호바목 7번째',
      boundary: '건축선',
      facilityText: '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ한옥의 경우',
      criteriaText: 'ㆍ처마선 1m 이상\n외벽선 2m 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)',
      criteriaText:
        'ㆍ1m 이상(한옥의 경우에는 처마선 1m 이상, 외벽선 2 미터 이상)',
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
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ준공업지역: 1m 이상\nㆍ준공업지역 외의 지역:\n1.5m 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외 한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설.',
      criteriaText: 'ㆍ1.5m 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로 건축법시행령 제2조 제17호에 의한 다중이용건축물',
      criteriaText: 'ㆍ1.5m 이상',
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
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        'ㆍ아파트: 6m 이상\nㆍ연립주택: 2m 이상\nㆍ다세대주택: 1m 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ위험물 저장 및 처리시설',
      criteriaText: 'ㆍ주거지역: 4m 이상\nㆍ그 밖의 지역: 2m 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ자동차관련시설\n(상업지역에서 건축하는 건축물을\n제외한다)',
      criteriaText: 'ㆍ주거지역: 3m 이상\nㆍ그 밖의 지역: 2m 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            ...COMMERCIAL_ZONES,
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ동물 및 식물 관련시설',
      criteriaText: 'ㆍ1m 이상',
      rules: [{uses: ['동물 및 식물 관련 시설'], distanceM: '1'}],
    },
    {
      key: '제2호바목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ자원순환 관련시설',
      criteriaText: 'ㆍ공업지역: 4m 이상\nㆍ그 밖의 지역: 6m 이상',
      rules: [
        {uses: ['자원순환 관련 시설'], zones: INDUSTRIAL_ZONES, distanceM: '4'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: INDUSTRIAL_ZONES,
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호바목 5번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ묘지 관련 시설',
      criteriaText: 'ㆍ6m 이상',
      rules: [{uses: ['묘지 관련 시설'], distanceM: '6'}],
    },
    {
      key: '제2호바목 6번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ장례시설, 격리병원',
      criteriaText: 'ㆍ6m 이상',
      rules: [{uses: ['장례식장', '격리병원'], distanceM: '6'}],
    },
    {
      key: '제2호바목 7번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ그 밖의 건축물',
      criteriaText:
        'ㆍ0.5m 이상(한옥의 경우에는 처마선 1m 이상, 외벽선 2m 이상)',
      rules: [
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제30조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경 하는 경우에는 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 3과 같다.<개정 제1965호, 2019.7.5.>\n[별표 3]\n대지안의 공지 기준(제30조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ준공업지역: 1.5m 이상\nㆍ준공업지역 외의 지역:\n3m 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 의한 산업단지에 건축하는 창고는 제외한다)\nㆍ준공업지역: 1.5m 이상\nㆍ준공업지역 외의 지역:\n3m 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다) 문화 및 집회시설(전시장 및 동․식물원을 제외) 및 종교시설\nㆍ3m 이상\n라. 다중이 이용하는 건축물\n(건축법시행령 제2조 제17호에 의한 다중이용 건축물)\nㆍ3m 이상\n마. 공동주택\nㆍ아파트: 6m 이상\n(부속용도: 3m 이상)\nㆍ연립주택: 2m 이상\nㆍ다세대주택: 1m 이상\n바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ해당 용도로 쓰는 바닥면적의 합계가\n1,500㎡ 이상인 업무시설 및\n일반숙박시설\nㆍ2m 이상\nㆍ위험물 저장 및 처리시설\nㆍ주거지역: 4m 이상\nㆍ주거지역 외의 지역:\n2m 이상\nㆍ자동차관련시설\nㆍ주거지역: 3m 이상\nㆍ주거지역 외의 지역:\n1m 이상\nㆍ동물 관련시설(식물관련시설 제외)\nㆍ1m 이상\nㆍ격리병원, 묘지 관련 시설, 장례시설\nㆍ6m 이상\nㆍ자원 순환 관련시설\nㆍ공업지역: 3m 이상\nㆍ공업지역 외의 지역:\n6m 이상\nㆍ한옥의 경우\nㆍ처마선 1m 이상\n외벽선 2m 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)\nㆍ1m 이상(한옥의 경우에는 처마선 1m 이상, 외벽선 2 미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역: 1m 이상\nㆍ준공업지역 외의 지역:\n1.5m 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외 한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설.\nㆍ1.5m 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로 건축법시행령 제2조 제17호에 의한 다중이용건축물\nㆍ1.5m 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ아파트: 6m 이상\nㆍ연립주택: 2m 이상\nㆍ다세대주택: 1m 이상\n바. 그 밖에\n건축조례로\n정하는 건축물\nㆍ위험물 저장 및 처리시설\nㆍ주거지역: 4m 이상\nㆍ그 밖의 지역: 2m 이상\nㆍ자동차관련시설\n(상업지역에서 건축하는 건축물을\n제외한다)\nㆍ주거지역: 3m 이상\nㆍ그 밖의 지역: 2m 이상\nㆍ동물 및 식물 관련시설\nㆍ1m 이상\nㆍ자원순환 관련시설\nㆍ공업지역: 4m 이상\nㆍ그 밖의 지역: 6m 이상\nㆍ묘지 관련 시설\nㆍ6m 이상\nㆍ장례시설, 격리병원\nㆍ6m 이상\nㆍ그 밖의 건축물\nㆍ0.5m 이상(한옥의 경우에는 처마선 1m 이상, 외벽선 2m 이상)',
})
