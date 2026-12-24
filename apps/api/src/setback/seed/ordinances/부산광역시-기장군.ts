import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 부산광역시 기장군 건축 조례 제39조, 별표 3. 2026-12-25 법제처 원문(2026-04-08 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '부산광역시 기장군',
  sourceTitle: '부산광역시 기장군 건축 조례',
  sourceArticle: '제39조, 별표 3',
  officialId: '2120273',
  promulgationNo: '1626',
  effectiveFrom: '2026-04-08',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2120273',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설',
      criteriaText: '․ 3미터 이상',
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
        '라. 의료시설 중 종합병원(해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상)․격리병원, 운수시설, 장례식장',
      criteriaText: '․ 3미터 이상',
      rules: [
        {uses: ['종합병원'], minFloorAreaSqm: '1000', distanceM: '3'},
        {uses: ['격리병원', '운수시설', '장례식장'], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․ 아파트 : 3미터 이상\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 위험물저장 및 처리시설을 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업으로 시행하는 상가건물',
      criteriaText:
        '․ 대지가 도로와 3면 이상을 접하는 경우 : 1.5미터 이상\n․ 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [
            applies(
              '별도대상',
              '시장정비사업 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '․1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 의료시설 중 종합병원․격리병원, 운수시설, 장례식장(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: ['종합병원', '격리병원', '운수시설', '장례식장'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '․아파트 : 3미터(단, 도시형 생활주택의 경우 2미터) 이상\n․연립주택 : 1.5미터 이상\n․다세대주택 : 1미터(단, 도시형 생활주택의 경우 0.5미터) 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {
          uses: ['다세대주택'],
          excludedUses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
        {
          uses: ['도시형생활주택'],
          excludedUses: ['아파트', '연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 위험물저장 및 처리시설을 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['위험물 저장 및 처리 시설'],
            minFloorAreaSqm: '200',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '1.5',
        ),
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업으로 시행하는 상가건물',
      criteriaText: '․ 1미터 이상',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제39조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경하는 경우에 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3와 같다.\n[별표 3] 대지 안의 공지 기준(제34조의2 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n․준공업지역 : 1.5미터 이상\n․준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설\n․ 3미터 이상\n라. 의료시설 중 종합병원(해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상)․격리병원, 운수시설, 장례식장\n․ 3미터 이상\n마. 공동주택\n․ 아파트 : 3미터 이상\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터\n바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 위험물저장 및 처리시설을 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상\n사. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업으로 시행하는 상가건물\n․ 대지가 도로와 3면 이상을 접하는 경우 : 1.5미터 이상\n․ 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다), 종교시설\n․ 1.5미터 이상\n라. 의료시설 중 종합병원․격리병원, 운수시설, 장례식장(상업지역에서 건축하는 건축물을 제외한다)\n․ 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n․아파트 : 3미터(단, 도시형 생활주택의 경우 2미터) 이상\n․연립주택 : 1.5미터 이상\n․다세대주택 : 1미터(단, 도시형 생활주택의 경우 0.5미터) 이상\n바. 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이상인 위험물저장 및 처리시설(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 위험물저장 및 처리시설을 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상\n사. 시장정비사업구역 중 일반주거지역, 준주거지역, 준공업지역 및 상업지역 안에서「전통시장 및 상점가 육성을 위한 특별법」에 의한 시장정비사업으로 시행하는 상가건물\n․ 1미터 이상',
})
