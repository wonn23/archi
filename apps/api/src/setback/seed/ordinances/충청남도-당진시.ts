import {
  applies,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 당진시 건축 조례 제36조, 별표 3. 2026-12-25 법제처 원문(2026-12-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 당진시',
  sourceTitle: '당진시 건축 조례',
  sourceArticle: '제36조, 별표 3',
  officialId: '2193641',
  promulgationNo: '1537',
  effectiveFrom: '2026-12-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193641',
  items: [
    {
      key: '제1호가목(1)',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호가목(2)',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(2) 공업지역 중 준공업지역',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제1호가목(3)',
      boundary: '건축선',
      facilityText:
        '가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(3) (1) 및 (2) 외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목(1)',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호나목(2) 1번째',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.\n(2) 공업지역 중 준공업지역',
      criteriaText: '1.5미터',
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
      key: '제1호나목(2) 2번째',
      boundary: '건축선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.\n(2) (1) 및 (2) 외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목(1)',
      boundary: '건축선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동·식물원을 제외한다)',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목(2)',
      boundary: '건축선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 종교시설',
      criteriaText: '3미터',
      rules: [{uses: ['종교시설'], minFloorAreaSqm: '1000', distanceM: '3'}],
    },
    {
      key: '제1호다목(3)',
      boundary: '건축선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 판매시설',
      criteriaText: '3미터',
      rules: [{uses: ['판매시설'], minFloorAreaSqm: '1000', distanceM: '3'}],
    },
    {
      key: '제1호다목(4)',
      boundary: '건축선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 숙박시설(여관 및 여인숙을 제외한다)',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설'],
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
      key: '제1호라목(1)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동·식물원에 한한다)',
      criteriaText: '3미터',
      rules: [{uses: ['전시장', '동식물원'], distanceM: '3'}],
    },
    {
      key: '제1호라목(2)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 운수시설',
      criteriaText: '3미터',
      rules: [{uses: ['운수시설'], distanceM: '3'}],
    },
    {
      key: '제1호라목(3)',
      boundary: '건축선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 의료시설(종합병원에 한한다)',
      criteriaText: '3미터',
      rules: [{uses: ['종합병원'], distanceM: '3'}],
    },
    {
      key: '제1호마목(1)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n(1) 아파트',
      criteriaText: '6미터',
      rules: [{uses: ['아파트'], distanceM: '6'}],
    },
    {
      key: '제1호마목(2)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n(2) 연립주택',
      criteriaText: '3미터',
      rules: [{uses: ['연립주택'], distanceM: '3'}],
    },
    {
      key: '제1호마목(3)',
      boundary: '건축선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [{uses: ['다세대주택'], distanceM: '1'}],
    },
    {
      key: '제1호바목(1)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택·다중주택',
      criteriaText: '1미터',
      rules: [{uses: ['다가구주택', '다중주택'], distanceM: '1'}],
    },
    {
      key: '제1호바목(2)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 숙박시설(여관에 한한다)',
      criteriaText: '2미터',
      rules: [
        {
          uses: ['일반숙박시설'],
          conditions: [applies('기타', '여관')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목(3)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 동물 및 식물관련시설 중 축사·도축장·\n도계장(단, 축사는 3,000제곱미터 이상)',
      criteriaText: '6미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '6'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '3000',
          conditions: [applies('기타', '축사')],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호바목(4)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 이상 3,000제곱미터 미만의 축사',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '3000',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호바목(5)',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(5) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사',
      criteriaText: '1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호항목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(5) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사',
      criteriaText:
        '단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조제1항제1호, 제9조제3항 및 제10조의2 규정에 따른 무허가 축사 개선대상 건축물의 경우에는 1미터로 적용한다.',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호(6)',
      boundary: '건축선',
      facilityText:
        '(6) 「도시개발법」에 의한 사업지구 및 택지개발사업지구,「산업입지 및 개발에 관한 법률」에 의한 산업단지의 지원시설 용지 및 이주단지 내에 건축물 하는 건축물',
      criteriaText: '1미터',
      rules: [
        {
          conditions: [
            applies(
              '별도대상',
              '도시개발사업지구·택지개발사업지구·산업단지 지원시설용지·이주단지의 건축물',
            ),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역(공동주택을 제외한다)',
      criteriaText: '3미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호나목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(1) 주거지역',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호나목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(2) 준공업지역',
      criteriaText: '1미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호나목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(3) (1) 및 (2) 외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: [
            '전용공업지역',
            '일반공업지역',
            '준공업지역',
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '경비실(동)'), NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호다목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n(1) 문화 및 집회시설\n(전시장 및 동·식물원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n(2) 종교시설',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['종교시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n(3) 판매시설',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호다목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n(4) 숙박시설(여관 및 여인숙을 제외한다)',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설'],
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
      key: '제2호라목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역은 제외한다.\n(1) 문화 및 집회시설\n(전시장 및 동·식물원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['전시장', '동식물원'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역은 제외한다.\n(2) 운수시설',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['운수시설'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호라목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역은 제외한다.\n(3) 의료시설(종합병원에 한한다)',
      criteriaText: '1.5미터',
      rules: [
        {uses: ['종합병원'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
      ],
    },
    {
      key: '제2호마목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n다만, 상업지역은 제외한다.\n(1) 아파트',
      criteriaText: '6미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
      ],
    },
    {
      key: '제2호마목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n다만, 상업지역은 제외한다.\n(2) 연립주택',
      criteriaText: '2미터',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호마목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n다만, 상업지역은 제외한다.\n(3) 다세대주택',
      criteriaText: '1미터',
      rules: [
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택·다중주택',
      criteriaText: '1미터',
      rules: [{uses: ['다가구주택', '다중주택'], distanceM: '1'}],
    },
    {
      key: '제2호바목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(2) 동물 및 식물관련시설 중 축사·도축장·도계장(단, 축사는 3,000제곱미터 이상)',
      criteriaText: '6미터',
      rules: [
        {uses: ['도축장', '도계장'], distanceM: '6'},
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '3000',
          conditions: [applies('기타', '축사')],
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호바목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(3) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 이상 3,000제곱미터 미만인 축사',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '3000',
          conditions: [applies('기타', '축사')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호바목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사',
      criteriaText: '1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호항목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(4) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사',
      criteriaText:
        '단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조제1항제1호, 제9조제3항 및 제10조의2 규정에 따른 무허가 축사 개선\n대상 건축물의 경우에는 0.5미터로 적용한다.',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
  ],
  sourceText:
    '제36조(대지안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 “별표 3”에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에 불구하고 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 부분에대하여는 이를 적용하지 아니한다.\n〔별표 3〕<개정 2018.09.28.>\n대지안의 공지(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축선으로부터 건축물까지\n띄어야 하는 거리\n가. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(1) 주거지역\n6미터\n(2) 공업지역 중 준공업지역\n1.5미터\n(3) (1) 및 (2) 외의 지역\n3미터\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.\n(1) 주거지역\n6미터\n(2) 공업지역 중 준공업지역\n1.5미터\n(2) (1) 및 (2) 외의 지역\n3미터\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동·식물원을 제외한다)\n3미터\n(2) 종교시설\n3미터\n(3) 판매시설\n3미터\n(4) 숙박시설(여관 및 여인숙을 제외한다)\n3미터\n라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 문화 및 집회시설(전시장 및 동·식물원에 한한다)\n3미터\n(2) 운수시설\n3미터\n(3) 의료시설(종합병원에 한한다)\n3미터\n마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n(1) 아파트\n6미터\n(2) 연립주택\n3미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택·다중주택\n1미터\n(2) 숙박시설(여관에 한한다)\n2미터\n(3) 동물 및 식물관련시설 중 축사·도축장·\n도계장(단, 축사는 3,000제곱미터 이상)\n6미터\n(4) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 이상 3,000제곱미터 미만의 축사\n3미터\n(5) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사\n1미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조제1항제1호, 제9조제3항 및 제10조의2 규정에 따른 무허가 축사 개선대상 건축물의 경우에는 1미터로 적용한다.\n(6) 「도시개발법」에 의한 사업지구 및 택지개발사업지구,「산업입지 및 개발에 관한 법률」에 의한 산업단지의 지원시설 용지 및 이주단지 내에 건축물 하는 건축물\n1미터\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n가. 전용주거지역(공동주택을 제외한다)\n3미터\n나. 당해 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장[경비실(동)은 제외한다.]의 경우 다음에서 정하는 바에 따른다. 단, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다.\n(1) 주거지역\n6미터\n(2) 준공업지역\n1미터\n(3) (1) 및 (2) 외의 지역\n3미터\n다. 당해 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n(1) 문화 및 집회시설\n(전시장 및 동·식물원에 한한다)\n1.5미터\n(2) 종교시설\n1.5미터\n(3) 판매시설\n1.5미터\n(4) 숙박시설(여관 및 여인숙을 제외한다)\n1.5미터\n라. 다중이 이용하는 건축물의 경우 다음에서 정하는 바에 따른다. 다만, 상업지역은 제외한다.\n(1) 문화 및 집회시설\n(전시장 및 동·식물원에 한한다)\n1.5미터\n(2) 운수시설\n1.5미터\n(3) 의료시설(종합병원에 한한다)\n1.5미터\n마. 공동주택의 경우 다음에서 정하는 바에 따른다.\n다만, 상업지역은 제외한다.\n(1) 아파트\n6미터\n(2) 연립주택\n2미터\n(3) 다세대주택\n1미터\n바. 그 밖에 건축물의 경우 다음에서 정하는 바에 따른다.\n(1) 단독주택 중 다가구주택·다중주택\n1미터\n(2) 동물 및 식물관련시설 중 축사·도축장·도계장(단, 축사는 3,000제곱미터 이상)\n6미터\n(3) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 이상 3,000제곱미터 미만인 축사\n3미터\n(4) 동물 및 식물관련시설 중 연면적의 합계 1,000제곱미터 미만인 축사\n1미터\n단, 법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조제1항제1호, 제9조제3항 및 제10조의2 규정에 따른 무허가 축사 개선\n대상 건축물의 경우에는 0.5미터로 적용한다.',
})
