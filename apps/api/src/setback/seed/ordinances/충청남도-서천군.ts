import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 서천군 건축 조례 제35조, 별표 3. 2026-12-25 법제처 원문(2026-08-11 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 서천군',
  sourceTitle: '서천군 건축 조례',
  sourceArticle: '제35조, 별표 3',
  officialId: '2159513',
  promulgationNo: '3079',
  effectiveFrom: '2026-08-11',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159513',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText: '․준공업지역: 1.5미터\n․준공업지역 외의 지역: 3미터',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText: '․준공업지역: 1.5미터\n․준공업지역 외의 지역: 3미터',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '3미터',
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
      key: '제1호라목(1)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 운수시설',
      criteriaText: '3미터',
      rules: [{uses: ['운수시설'], distanceM: '3'}],
    },
    {
      key: '제1호라목(2)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '3미터',
      rules: [{uses: ['종합병원'], distanceM: '3'}],
    },
    {
      key: '제1호마목(1)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제1호마목(2)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제1호마목(3)',
      boundary: '건축선',
      facilityText: '마. 공동주택\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호바목(1)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장 및 처리시설',
      criteriaText: '4미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '4'}],
    },
    {
      key: '제1호바목(2)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 동물 및 식물 관련 시설 중 도축장, 도계장, 축사(해당 용도로 쓰이는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다), 자원순환 관련시설, 묘지관련시설',
      criteriaText:
        '3미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조에 따른 무허가 축사 개선대상 건축물의 경우에는 0.5미터로 적용한다.',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제1호바목(3)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['장례식장'], distanceM: '3'}],
    },
    {
      key: '제1호바목(4)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 노유자시설',
      criteriaText: '1미터',
      rules: [{uses: ['노유자시설'], distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: '1미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText: '․준공업지역: 1미터\n․준공업지역 외의 지역: 1.5미터',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '1.5미터',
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
      key: '제2호라목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)의 경우 다음에서 정하는 바에 따른다.\n(1) 운수시설',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['운수시설'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호라목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)의 경우 다음에서 정하는 바에 따른다.\n(2) 의료시설(종합병원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['종합병원'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목(1)',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n(1) 아파트',
      criteriaText: '3미터',
      rules: [{uses: ['아파트'], distanceM: '3'}],
    },
    {
      key: '제2호마목(2)',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [{uses: ['연립주택'], distanceM: '2'}],
    },
    {
      key: '제2호마목(3)',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n(3) 다세대주택',
      criteriaText: '2미터',
      rules: [{uses: ['다세대주택'], distanceM: '2'}],
    },
    {
      key: '제2호바목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장 및 처리시설',
      criteriaText: '4미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '4'}],
    },
    {
      key: '제2호바목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 동물 및 식물 관련 시설 중 도축장, 도계장, 축사(해당 용도로 쓰이는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다), 자원순환 관련시설, 묘지관련시설',
      criteriaText:
        '3미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조에 따른 무허가 축사 개선대상 건축물의 경우에는 0.5미터로 적용한다.',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호바목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 장례식장',
      criteriaText: '3미터',
      rules: [{uses: ['장례식장'], distanceM: '3'}],
    },
    {
      key: '제2호바목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 노유자시설',
      criteriaText: '1미터',
      rules: [{uses: ['노유자시설'], distanceM: '1'}],
    },
  ],
  sourceText:
    '제35조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에도 불구하고 법 제59조에 따라 맞벽건축 또는 연결 복도를 설치하는 부분에는 적용하지 않는다.<개정 2020.12.21.>\n[별표 3]<개정 2017.12.29.>\n대지 안의 공지(제35조제1항 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축선으로부터 건축물까지 띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역: 1.5미터\n․준공업지역 외의 지역: 3미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)\n․준공업지역: 1.5미터\n․준공업지역 외의 지역: 3미터\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n3미터\n라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 운수시설\n3미터\n(2) 의료시설(종합병원에 한한다)\n3미터\n마. 공동주택\n(1) 아파트\n3미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장 및 처리시설\n4미터\n(2) 동물 및 식물 관련 시설 중 도축장, 도계장, 축사(해당 용도로 쓰이는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다), 자원순환 관련시설, 묘지관련시설\n3미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조에 따른 무허가 축사 개선대상 건축물의 경우에는 0.5미터로 적용한다.\n(3) 장례식장\n3미터\n(4) 노유자시설\n1미터\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n1미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역: 1미터\n․준공업지역 외의 지역: 1.5미터\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n1.5미터\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)의 경우 다음에서 정하는 바에 따른다.\n(1) 운수시설\n1.5미터\n(2) 의료시설(종합병원에 한한다)\n1.5미터\n마. 공동주택\n(1) 아파트\n3미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n2미터\n바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 위험물저장 및 처리시설\n4미터\n(2) 동물 및 식물 관련 시설 중 도축장, 도계장, 축사(해당 용도로 쓰이는 바닥면적의 합계가 500제곱미터 이상인 경우에 한한다), 자원순환 관련시설, 묘지관련시설\n3미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조에 따른 무허가 축사 개선대상 건축물의 경우에는 0.5미터로 적용한다.\n(3) 장례식장\n3미터\n(4) 노유자시설\n1미터\n[비고] 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지안의 공지 기준을 2분의 1로 완화하여 적용한다. 단, 최소 0.5미터 이상은 띄어야 한다.',
})
