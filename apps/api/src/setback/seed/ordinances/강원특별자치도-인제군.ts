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

/** 인제군 건축 조례 제32조, 별표 2. 2026-12-25 법제처 원문(2024-09-12 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 인제군',
  sourceTitle: '인제군 건축 조례',
  sourceArticle: '제32조, 별표 2',
  officialId: '1966277',
  promulgationNo: '2743',
  effectiveFrom: '2024-09-12',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1966277',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외)',
      criteriaText:
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외)',
      criteriaText:
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동·식물원은 제외) 및 종교시설',
      criteriaText: '·3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 의료시설(장례식장에 한함), 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 위험물 처리시설',
      criteriaText: '·3미터 이상',
      rules: [
        {uses: ['장례식장'], distanceM: '3'},
        {uses: ['운수시설'], minFloorAreaSqm: '1000', distanceM: '3'},
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '·아파트: 6미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 모든 건축물(연면적의 합계가 1,000제곱미터 이하인 건축물은 제회)',
      criteriaText:
        '·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000.01', isFallback: true, distanceM: '1'},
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
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        '·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외)',
      criteriaText:
        '·준공업지역: 2미터 이상\n·준공업지역 외의 지역: 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '2',
          '3',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동·식물원은 제외) 및 종교시설',
      criteriaText: '·3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외)로서 의료시설(장례식장에 한함), 바닥면적 합계가 1,000제곱미터이상인 운수시설, 위험물처리시설',
      criteriaText: '·1.5미터 이상',
      rules: [
        {uses: ['장례식장'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택은 제외)',
      criteriaText:
        '·아파트: 5미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '5'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 모든 건축물',
      criteriaText:
        '·0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
    '제32조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및  인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다.\n[별표 2]\n대지의 공지 기준(제32조관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙 제외), 문화 및 집회시설(전시장 및 동·식물원은 제외) 및 종교시설\n·3미터 이상\n라. 다중이 이용하는 건축물로서 의료시설(장례식장에 한함), 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 위험물 처리시설\n·3미터 이상\n마. 공동주택\n·아파트: 6미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상\n바. 그 밖에 모든 건축물(연면적의 합계가 1,000제곱미터 이하인 건축물은 제회)\n·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외)\n·준공업지역: 2미터 이상\n·준공업지역 외의 지역: 3미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동·식물원은 제외) 및 종교시설\n·3미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외)로서 의료시설(장례식장에 한함), 바닥면적 합계가 1,000제곱미터이상인 운수시설, 위험물처리시설\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택은 제외)\n·아파트: 5미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상\n바. 그 밖에 모든 건축물\n·0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n비고: 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대하여는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.',
})
