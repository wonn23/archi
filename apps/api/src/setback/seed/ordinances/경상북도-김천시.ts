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

/** 김천시 건축 조례 제34조, 별표 4. 2026-12-24 법제처 원문(2025-12-26 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 김천시',
  sourceTitle: '김천시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2098025',
  promulgationNo: '1692',
  effectiveFrom: '2025-12-26',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2098025',
  items: [
    {
      key: '제1호(1)',
      boundary: '건축선',
      facilityText:
        '▪해당 용도로 사용되는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: '- 준공업지역: 1.5m 이상\n- 준공업지역 외: 3m 이상',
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
      key: '제1호(2)',
      boundary: '건축선',
      facilityText:
        '▪해당 용도로 사용되는 바닥면적의 합계가 500㎡ 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)',
      criteriaText: '- 준공업지역: 1.5m 이상\n- 준공업지역 외: 3m 이상',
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
      key: '제1호(3)',
      boundary: '건축선',
      facilityText:
        '▪해당 용도로 사용되는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설',
      criteriaText: '- 3m 이상',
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
      key: '제1호(4)',
      boundary: '건축선',
      facilityText: '▪공동주택',
      criteriaText:
        '- 아파트: 4m 이상\n- 연립주택: 2m 이상\n- 다세대주택: 1m 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호(5)',
      boundary: '건축선',
      facilityText:
        '▪다중이 이용하는 건축물로서 16층 이상이거나해당 용도로 사용되는 바닥면적의 합계가 5,000㎡ 이상인 문화 및 집회시설(동․식물원은 제외한다), 종교시설, 운수시설 중 여객용시설, 의료시설 중 종합병원, 숙박시설 중 관광숙박시설',
      criteriaText: '- 3m 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설', '종합병원', '관광숙박시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['문화 및 집회시설', '종교시설', '종합병원', '관광숙박시설'],
          excludedUses: ['동식물원'],
          conditions: [floorsFrom(16)],
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          conditions: [applies('기타', '여객용 시설'), floorsFrom(16)],
          distanceM: '3',
        },
        {
          conditions: [
            floorsFrom(16),
            applies('해석', '"16층 이상"이 모든 용도에 걸리는지'),
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호(6)',
      boundary: '건축선',
      facilityText: '▪한옥',
      criteriaText: '- 「한옥 등 건축자산의 진흥에 관한 법률」에 따름',
      rules: [{conditions: [applies('별도대상', '한옥')], distanceM: null}],
    },
    {
      key: '제2호(1)',
      boundary: '인접대지경계선',
      facilityText: '▪전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: '- 1m 이상',
      rules: [
        {
          uses: [],
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호(2)',
      boundary: '인접대지경계선',
      facilityText:
        '▪해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: '- 준공업지역: 1m 이상\n- 준공업지역 외: 1.5m 이상',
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
      key: '제2호(3)',
      boundary: '인접대지경계선',
      facilityText:
        '▪상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설',
      criteriaText: '- 2m 이상',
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
      key: '제2호(4)',
      boundary: '인접대지경계선',
      facilityText:
        '▪공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '- 아파트: 4m 이상\n- 연립주택: 2m 이상\n- 다세대주택: 1m 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호(5)',
      boundary: '인접대지경계선',
      facilityText:
        '▪다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 16층 이상이거나 해당 용도로 사용되는 바닥면적의 합계가 5,000㎡ 이상인 문화 및 집회시설(동․식물원은 제외한다), 종교시설, 운수시설 중 여객용시설, 의료시설 중 종합병원, 숙박시설 중 관광숙박시설',
      criteriaText: '- 2m 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설', '종교시설', '종합병원', '관광숙박시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설', '종교시설', '종합병원', '관광숙박시설'],
          excludedUses: ['동식물원'],
          conditions: [floorsFrom(16)],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          conditions: [applies('기타', '여객용 시설'), floorsFrom(16)],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [
            floorsFrom(16),
            applies('해석', '"16층 이상"이 모든 용도에 걸리는지'),
          ],
          distanceM: '2',
        }),
      ],
    },
    {
      key: '제2호(6)',
      boundary: '인접대지경계선',
      facilityText: '▪한옥',
      criteriaText: '- 「한옥 등 건축자산의 진흥에 관한 법률」에 따름',
      rules: [{conditions: [applies('별도대상', '한옥')], distanceM: null}],
    },
  ],
  sourceText:
    '제34조 (대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 대지 안의 공지는 별표 4에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에도 불구하고 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 부분에 대해서는 제1항을 적용하지 아니한다.\n【별표 4】<개정 2025.12.26.>\n대지 안의 공지기준 (제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정한 건축기준의 범위\n▪해당 용도로 사용되는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n- 준공업지역: 1.5m 이상\n- 준공업지역 외: 3m 이상\n▪해당 용도로 사용되는 바닥면적의 합계가 500㎡ 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n- 준공업지역: 1.5m 이상\n- 준공업지역 외: 3m 이상\n▪해당 용도로 사용되는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설\n- 3m 이상\n▪공동주택\n- 아파트: 4m 이상\n- 연립주택: 2m 이상\n- 다세대주택: 1m 이상\n▪다중이 이용하는 건축물로서 16층 이상이거나해당 용도로 사용되는 바닥면적의 합계가 5,000㎡ 이상인 문화 및 집회시설(동․식물원은 제외한다), 종교시설, 운수시설 중 여객용시설, 의료시설 중 종합병원, 숙박시설 중 관광숙박시설\n- 3m 이상\n▪한옥\n- 「한옥 등 건축자산의 진흥에 관한 법률」에 따름\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정한 건축기준의 범위\n▪전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n- 1m 이상\n▪해당 용도로 쓰는 바닥면적의 합계가 500㎡ 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n- 준공업지역: 1m 이상\n- 준공업지역 외: 1.5m 이상\n▪상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 1,000㎡ 이상인 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외), 종교시설\n- 2m 이상\n▪공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n- 아파트: 4m 이상\n- 연립주택: 2m 이상\n- 다세대주택: 1m 이상\n▪다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 16층 이상이거나 해당 용도로 사용되는 바닥면적의 합계가 5,000㎡ 이상인 문화 및 집회시설(동․식물원은 제외한다), 종교시설, 운수시설 중 여객용시설, 의료시설 중 종합병원, 숙박시설 중 관광숙박시설\n- 2m 이상\n▪한옥\n- 「한옥 등 건축자산의 진흥에 관한 법률」에 따름',
})
