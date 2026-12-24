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

/** 영덕군 건축 조례 제23조, 별표 2. 2026-12-25 법제처 원문(2027-01-01 시행본)과 대조했다. 시행 전부터 쓴다(early-ordinances.ts). */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 영덕군',
  sourceTitle: '영덕군 건축 조례',
  sourceArticle: '제23조, 별표 2',
  officialId: '2183551',
  promulgationNo: '2472',
  effectiveFrom: '2027-01-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2183551',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '·3미터 이상',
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
        '라. “다”항의 용도로 바닥면적의 합계가 5,000제곱미터 이상인 건축물',
      criteriaText: '·4미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '4',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '·아파트: 3미터 이상(다만 처마에서\n2.5미터 이상)\n·연립주택: 2미터 이상\n·다세대주택: 1.5미터 이상(다만 처마\n에서 1미터 이상)',
      rules: [
        {uses: ['아파트'], distanceM: '3', measuredFrom: '외벽선'},
        {uses: ['아파트'], distanceM: '2.5', measuredFrom: '처마선'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1.5', measuredFrom: '외벽선'},
        {uses: ['다세대주택'], distanceM: '1', measuredFrom: '처마선'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 제2종근린생활시설 중 종교집회장과\n교육연구시설 중 학원, 노유자시설\n및 장례식장에 해당하는 건축물',
      criteriaText:
        '·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {
          uses: ['종교집회장', '학원'],
          excludedUses: ['종교시설', '제2종 근린생활시설'],
          distanceM: '1',
        },
        {uses: ['노유자시설', '장례식장'], distanceM: '1'},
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
        '·1미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '·1.5미터 이상',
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
        '라. 해당용도로 사용되는 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외), 의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.',
      criteriaText: '·1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: [
            '운수시설',
            '종합병원',
            '격리병원',
            '운동시설',
            '교육연구시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '·아파트: 아파트: 3미터 이상(다만\n처마에서 2.5미터 이상)\n·연립주택: 1.5미터 이상\n·다세대주택: 1미터 이상(다만 처마\n에서 0.5미터 이상)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          distanceM: '3',
          measuredFrom: '외벽선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          distanceM: '2.5',
          measuredFrom: '처마선',
        }),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '1',
          measuredFrom: '외벽선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '0.5',
          measuredFrom: '처마선',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 기타 건축물',
      criteriaText:
        '·0.5미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)',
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
    '제23조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 할 경우 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄워야 할 거리는 별표 2와 같다. <개정 2023. 12. 29.>\n[별표2]\n대지의 공지 기준(제23조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·3미터 이상\n라. “다”항의 용도로 바닥면적의 합계가 5,000제곱미터 이상인 건축물\n·4미터 이상\n마. 공동주택\n·아파트: 3미터 이상(다만 처마에서\n2.5미터 이상)\n·연립주택: 2미터 이상\n·다세대주택: 1.5미터 이상(다만 처마\n에서 1미터 이상)\n바. 제2종근린생활시설 중 종교집회장과\n교육연구시설 중 학원, 노유자시설\n및 장례식장에 해당하는 건축물\n·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지 띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n·1미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·1.5미터 이상\n라. 해당용도로 사용되는 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외), 의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다.\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n·아파트: 아파트: 3미터 이상(다만\n처마에서 2.5미터 이상)\n·연립주택: 1.5미터 이상\n·다세대주택: 1미터 이상(다만 처마\n에서 0.5미터 이상)\n바. 기타 건축물\n·0.5미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)\n비고: 띄어야 하는 거리는 건축물의 각 부분(노대, 계단, 처마 끝을 포함한다)에서 건축선 및 인접대지경계선까지의 직각방향의 수평거리를 의미한다.',
})
