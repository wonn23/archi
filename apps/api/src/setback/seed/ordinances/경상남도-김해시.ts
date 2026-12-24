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

/** 김해시 건축 조례 제41조, 별표 5. 2026-12-25 법제처 원문(2026-12-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 김해시',
  sourceTitle: '김해시 건축 조례',
  sourceArticle: '제41조, 별표 5',
  officialId: '2201097',
  promulgationNo: '2335',
  effectiveFrom: '2026-12-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2201097',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ 준공업지역\n- 1.5미터 이상\nㆍ 준공업지역 외의 지역\n- 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ 준공업지역\n- 1.5미터 이상\nㆍ 준공업지역 외의 지역\n- 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 운수시설, 의료시설(종합병원, 요양병원), 노유자시설, 업무시설(오피스텔), 위험물 저장 및 처리 시설, 장례시설',
      criteriaText: 'ㆍ 3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '종합병원',
            '요양병원',
            '노유자시설',
            '오피스텔',
            '위험물 저장 및 처리 시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ 아파트 : 6미터 이상\n(30세대 미만 3미터 이상)\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          conditions: [excludes('기타', '30세대 미만')],
          distanceM: '6',
        },
        {
          uses: ['아파트'],
          conditions: [applies('기타', '30세대 미만')],
          distanceM: '3',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 가목부터 마목까지에 해당하지 아니하는 용도 및 규모의 건축물\n[단독주택(「건축법 시행령」별표1 제1호가목 단독주택에 한정한다) 및 연면적 150제곱미터 미만인 근린생활시설은 제외한다]',
      criteriaText:
        'ㆍ 1미터 이상\n1) 2면 이상의 도로에 접할 경우 넓은 도로에 적용한다.\n2) 도로의 모퉁이에서 정하는 건축선은 적용하지 아니한다.\n3) 1)에도 불구하고 가로구역의 경우 장변에 접한 도로(주도로)로 한정한다.',
      rules: [
        {
          excludedUses: [
            '단독주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 넓은 도로에 적용합니다.'],
        },
        {
          uses: ['단독주택'],
          conditions: [excludes('기타', '별표 1 제1호가목의 단독주택')],
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 넓은 도로에 적용합니다.'],
        },
        {
          uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
          minFloorAreaSqm: '150',
          isFallback: true,
          distanceM: '1',
          notes: ['2면 이상의 도로에 접하면 넓은 도로에 적용합니다.'],
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: 'ㆍ 1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '․ 준공업지역\n- 1미터 이상\n․ 준공업지역 외의 지역\n- 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치하는 건축물은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 운수시설, 의료시설(종합병원, 요양병원), 노유자시설, 업무시설(오피스텔), 위험물 저장 및 처리 시설, 장례시설',
      criteriaText: 'ㆍ 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: [
            '운수시설',
            '종합병원',
            '요양병원',
            '노유자시설',
            '오피스텔',
            '위험물 저장 및 처리 시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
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
        'ㆍ 아파트 : 6미터 이상\n(30세대 미만 3미터 이상)\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [excludes('기타', '30세대 미만')],
          distanceM: '6',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [applies('기타', '30세대 미만')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 가목부터 마목까지에 해당하지 아니하는 용도 및 규모의 건축물',
      criteriaText:
        'ㆍ 0.5미터 이상\n(상업지역에 건축하는 주상복합 건축물로서 공동주택용도 외 가목 내지 마목을 제외한 용도 : 1미터 이상)',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
        {
          zones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '주상복합 건축물의 공동주택 외 용도')],
          isFallback: true,
          distanceM: '0.5',
        },
        {
          zones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '주상복합 건축물의 공동주택 외 용도')],
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제41조(대지의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하는 경우에 건축선 또는 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 5에 따른다.\n[별표 5] <개정 2025.5.14.>\n대지의 공지 기준(제41조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ 준공업지역\n- 1.5미터 이상\nㆍ 준공업지역 외의 지역\n- 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ 준공업지역\n- 1.5미터 이상\nㆍ 준공업지역 외의 지역\n- 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ 3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 운수시설, 의료시설(종합병원, 요양병원), 노유자시설, 업무시설(오피스텔), 위험물 저장 및 처리 시설, 장례시설\nㆍ 3미터 이상\n마. 공동주택\nㆍ 아파트 : 6미터 이상\n(30세대 미만 3미터 이상)\nㆍ 연립주택 : 2미터 이상\nㆍ 다세대주택 : 1미터 이상\n바. 가목부터 마목까지에 해당하지 아니하는 용도 및 규모의 건축물\n[단독주택(「건축법 시행령」별표1 제1호가목 단독주택에 한정한다) 및 연면적 150제곱미터 미만인 근린생활시설은 제외한다]\nㆍ 1미터 이상\n1) 2면 이상의 도로에 접할 경우 넓은 도로에 적용한다.\n2) 도로의 모퉁이에서 정하는 건축선은 적용하지 아니한다.\n3) 1)에도 불구하고 가로구역의 경우 장변에 접한 도로(주도로)로 한정한다.\n비고 : 제1호에 따른 건축물의 부속건축물에 대해서는 건축선으로부터 건축물까지 0.5미터 이상 띄어야 한다.\n2. 인접대지 경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 5백제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n․ 준공업지역\n- 1미터 이상\n․ 준공업지역 외의 지역\n- 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치하는 건축물은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 1천제곱미터 이상인 운수시설, 의료시설(종합병원, 요양병원), 노유자시설, 업무시설(오피스텔), 위험물 저장 및 처리 시설, 장례시설\nㆍ 1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ 아파트 : 6미터 이상\n(30세대 미만 3미터 이상)\nㆍ 연립주택 : 3미터 이상\nㆍ 다세대주택 : 2미터 이상\n바. 가목부터 마목까지에 해당하지 아니하는 용도 및 규모의 건축물\nㆍ 0.5미터 이상\n(상업지역에 건축하는 주상복합 건축물로서 공동주택용도 외 가목 내지 마목을 제외한 용도 : 1미터 이상)',
})
