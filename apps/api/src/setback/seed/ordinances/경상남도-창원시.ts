import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 창원시 건축 조례 제30조, 별표 3. 2026-12-25 법제처 원문(2026-05-15 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 창원시',
  sourceTitle: '창원시 건축 조례',
  sourceArticle: '제30조, 별표 3',
  officialId: '2129943',
  promulgationNo: '2315',
  effectiveFrom: '2026-05-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2129943',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 운수시설, 의료시설 중 종합병원․격리병원․장례식장․정신병원',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '격리병원', '장례식장', '정신병원'],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트: 3미터 이상(너비 15미터 이상의 도로에 접한 경우 6미터 이상)\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          conditions: [excludes('도로접면', '너비 15m 이상 도로')],
          distanceM: '3',
        },
        {
          uses: ['아파트'],
          conditions: [applies('도로접면', '너비 15m 이상 도로')],
          distanceM: '6',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 위험물 저장 및 처리 시설, 자동차 관련 시설(주차, 세차, 운전학원, 정비학원은 제외한다) 동물 및 식물 관련 시설 중 축사, 가축시설, 도축장, 도계장',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '2'},
        {
          uses: ['자동차 관련 시설'],
          conditions: [
            excludes('기타', '주차장, 세차장, 운전학원 또는 정비학원'),
          ],
          distanceM: '2',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '2',
        },
        {uses: ['도축장', '도계장'], distanceM: '2'},
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 가목부터 바목까지에 해당하지 않는 용도 및 규모의 건축물(2면 이상의 도로에 접할 경우 주도로에 한정한다). 다만, 단독주택(단독주택, 다중주택, 공관에 한정한다) 및 연면적 500제곱미터 미만인 제1종ㆍ제2종 근린생활시설, 창고시설(농어업용)은 제외한다.',
      criteriaText: 'ㆍ1미터 이상',
      rules: [
        {
          excludedUses: [
            '단독주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
            '창고시설',
          ],
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
        {
          uses: ['다가구주택'],
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
        {
          uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
          minFloorAreaSqm: '500',
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
        {
          uses: ['창고시설'],
          conditions: [excludes('기타', '농어업용 창고')],
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 주도로에만 적용합니다.'],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: 'ㆍ1미터 이상(한옥의 경우에는 처마선 1미터)',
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
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ 준공업지역: 1미터 이상\nㆍ 준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 운수시설, 의료시설 중 종합병원ㆍ격리병원ㆍ장례식장ㆍ정신병원',
      criteriaText: 'ㆍ 2미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '격리병원', '장례식장', '정신병원'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)',
      criteriaText:
        'ㆍ 아파트: 6미터 이상\nㆍ 연립주택: 3미터 이상\nㆍ 다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 500제곱미터 미만인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다), 위험물 저장 및 처리 시설, 자동차 관련 시설 중 폐차장, 검사장, 자동차매매장, 정비공장',
      criteriaText: 'ㆍ 1미터 이상',
      rules: [
        {
          uses: ['공장'],
          maxFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '1'},
        {
          uses: ['자동차 관련 시설'],
          conditions: [applies('기타', '폐차장, 검사장, 매매장 또는 정비공장')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 가목부터 바목까지에 해당하지 않는 용도의 건축물',
      criteriaText: 'ㆍ 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제30조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에는 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다. <개정 2014.10.27>1. 삭제 <2014.10.27>2. 삭제 <2014.10.27>3. 삭제 <2014.10.27>\n■ 창원시 건축 조례 [별표 3] <개정 2022. 2. 15.>\n대지 안의 공지 기준(제30조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원은 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 운수시설, 의료시설 중 종합병원․격리병원․장례식장․정신병원\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트: 3미터 이상(너비 15미터 이상의 도로에 접한 경우 6미터 이상)\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상\n바. 위험물 저장 및 처리 시설, 자동차 관련 시설(주차, 세차, 운전학원, 정비학원은 제외한다) 동물 및 식물 관련 시설 중 축사, 가축시설, 도축장, 도계장\nㆍ2미터 이상\n사. 가목부터 바목까지에 해당하지 않는 용도 및 규모의 건축물(2면 이상의 도로에 접할 경우 주도로에 한정한다). 다만, 단독주택(단독주택, 다중주택, 공관에 한정한다) 및 연면적 500제곱미터 미만인 제1종ㆍ제2종 근린생활시설, 창고시설(농어업용)은 제외한다.\nㆍ1미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터 이상(한옥의 경우에는 처마선 1미터)\n나. 해당 용도로 쓰는 바닥면적의 합계가500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역: 1미터 이상\nㆍ 준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원은 제외한다) 및 종교시설\nㆍ 3미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 운수시설, 의료시설 중 종합병원ㆍ격리병원ㆍ장례식장ㆍ정신병원\nㆍ 2미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)\nㆍ 아파트: 6미터 이상\nㆍ 연립주택: 3미터 이상\nㆍ 다세대주택: 2미터 이상\n바. 500제곱미터 미만인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다), 위험물 저장 및 처리 시설, 자동차 관련 시설 중 폐차장, 검사장, 자동차매매장, 정비공장\nㆍ 1미터 이상\n사. 가목부터 바목까지에 해당하지 않는 용도의 건축물\nㆍ 0.5미터 이상\n비고: 제1호가목부터 라목까지 건축물의 부속용도에 해당하는 건축물에 대하여는 주된 용도에 적용되는 대지의 공지 기준을 2분의 1로 완화하여 적용한다. 다만, 최소 1미터 이상은 띄어야 한다.',
})
