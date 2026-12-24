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

/** 김제시 건축 조례 제39조, 별표 5. 2026-12-25 법제처 원문(2026-12-16 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 김제시',
  sourceTitle: '김제시 건축 조례',
  sourceArticle: '제39조, 별표 5',
  officialId: '2196261',
  promulgationNo: '1881',
  effectiveFrom: '2026-12-16',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196261',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상의 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설․숙박시설(여관 및 여인숙을 제외한다)․문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '․ 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설․의료시설․교육연구시설 중 학원․노유자시설․운동시설․업무시설․숙박시설(여관 및 여인숙에 한함)․위락시설․자동차관련시설․관광휴게시설',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '2000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(다만, 부대시설 및 복리시설은 0.5미터 이상)',
      criteriaText:
        '․ 아파트 3미터 이상\n․ 연립주택 2미터 이상\n․ 다세대주택 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '3',
          notes: ['부대시설과 복리시설은 0.5m 이상 띄웁니다.'],
        },
        {
          uses: ['연립주택'],
          distanceM: '2',
          notes: ['부대시설과 복리시설은 0.5m 이상 띄웁니다.'],
        },
        {
          uses: ['다세대주택'],
          distanceM: '1',
          notes: ['부대시설과 복리시설은 0.5m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 바닥면적의 합계가 1천제곱미터 이상인 모든 건축물 (마목 제외)',
      criteriaText: '․ 1미터 이상',
      rules: [
        {excludedUses: ['공동주택'], minFloorAreaSqm: '1000', distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외)',
      criteriaText:
        '․ 1미터 이상(단 한옥의 경우에는 처마선 0.5미터이상, 외벽선 1미터이상)',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설․숙박시설(여관 및 여인숙을 제외한다)․문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․ 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설․의료시설․교육연구시설 중 학원․노유자시설․운동시설․업무시설․숙박시설(여관 및 여인숙에 한함)․위락시설․자동차관련시설․관광휴게시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '학원',
            '노유자시설',
            '운동시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택. 다만, 상업지역에서 건축하는 공동주택을 제외한다.',
      criteriaText:
        '․ 아파트 3미터 이상\n․ 연립주택 1.5미터 이상\n․ 다세대주택 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 모든 건축물. 다만, 맞벽건축물은 제외한다.',
      criteriaText: '․ 0.5미터 이상',
      rules: [{distanceM: '0.5', notes: ['맞벽건축물은 제외됩니다.']}],
    },
  ],
  sourceText:
    '제39조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 5에서 정하는 바에 의한다.\n[별표 5]\n대지 안의 공지 (제39조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상의 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 :\n3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설․숙박시설(여관 및 여인숙을 제외한다)․문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n․ 3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설․의료시설․교육연구시설 중 학원․노유자시설․운동시설․업무시설․숙박시설(여관 및 여인숙에 한함)․위락시설․자동차관련시설․관광휴게시설\n․ 3미터 이상\n마. 공동주택\n(다만, 부대시설 및 복리시설은 0.5미터 이상)\n․ 아파트 3미터 이상\n․ 연립주택 2미터 이상\n․ 다세대주택 1미터 이상\n바. 바닥면적의 합계가 1천제곱미터 이상인 모든 건축물 (마목 제외)\n․ 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n용도 및 지역 내 대상건축물\n건축기준의 범위\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외)\n․ 1미터 이상(단 한옥의 경우에는 처마선 0.5미터이상, 외벽선 1미터이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 :\n1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설․숙박시설(여관 및 여인숙을 제외한다)․문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․ 1.5미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설․의료시설․교육연구시설 중 학원․노유자시설․운동시설․업무시설․숙박시설(여관 및 여인숙에 한함)․위락시설․자동차관련시설․관광휴게시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n․ 1.5미터 이상\n마. 공동주택. 다만, 상업지역에서 건축하는 공동주택을 제외한다.\n․ 아파트 3미터 이상\n․ 연립주택 1.5미터 이상\n․ 다세대주택 1미터 이상\n바. 모든 건축물. 다만, 맞벽건축물은 제외한다.\n․ 0.5미터 이상\n비 고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2011년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물은 건축기준을 2분의 1로 완화하여 적용함.\n2) 제1호에 해당하는 건축물(별표1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20m 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20m이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 안의 공지 기준을 따른다.',
})
