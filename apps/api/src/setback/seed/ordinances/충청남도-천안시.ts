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

/** 천안시 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2025-11-11 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 천안시',
  sourceTitle: '천안시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2084345',
  promulgationNo: '2873',
  effectiveFrom: '2025-11-11',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2084345',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역\n: 1.5미터 이상\n• 준공업지역 외의 지역: 3미터 이상',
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
      key: '제1호나목',
      boundary: '건축선',
      facilityText: '나. 판매시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [{uses: ['판매시설'], minFloorAreaSqm: '1000', distanceM: '3'}],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 숙박시설(일반숙박시설은 제외한다),문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['숙박시설', '문화 및 집회시설', '종교시설'],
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
        '라. 문화 및 집회시설(전시장 및 동‧식물원에 한함), 운수시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['전시장', '동식물원', '운수시설'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 의료시설(종합병원에 한함)',
      criteriaText: '• 4미터 이상',
      rules: [{uses: ['종합병원'], distanceM: '4'}],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 공동주택',
      criteriaText:
        '• 아파트 : 6미터 이상[주택법시행령 제10조제1항제1호에 따른 원룸형주택(아파트)은 3미터 이상]\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          conditions: [excludes('기타', '원룸형 주택')],
          distanceM: '6',
        },
        {
          uses: ['아파트'],
          conditions: [applies('기타', '원룸형 주택')],
          distanceM: '3',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 업무시설\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText: '• 1미터 이상',
      rules: [
        {uses: ['업무시설'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아. 위락시설, 숙박시설(일반 숙박시설에 한한다)\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['위락시설', '일반숙박시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호자목',
      boundary: '건축선',
      facilityText:
        '자. 위험물저장 및 처리시설, 자원순환 관련 시설, 묘지관련시설, 동물 및 식물관련시설',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
            '동물 및 식물 관련 시설',
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호차목',
      boundary: '건축선',
      facilityText:
        '차. 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외)․도축장․도계장',
      criteriaText:
        '• 5미터 이상 (법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물(신축,증축,개축 부대 처리시설 포함)의 경우에는 대지안의 공지 기준을 1미터 이상으로 적용)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies('기타', '축사(양잠·양봉·양어시설·곤충사육시설 제외)'),
          ],
          distanceM: '5',
        },
        {uses: ['도축장', '도계장'], distanceM: '5'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상',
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
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 판매시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 숙박시설(일반숙박시설은 제외한다),문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 문화 및 집회시설(전시장 및 동‧식물원에 한함), 운수시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['전시장', '동식물원', '운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 의료시설(종합병원에 한함)\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText: '• 3미터 이상',
      rules: [
        {uses: ['종합병원'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 공동주택\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 6미터 이상[주택법시행령 제10제1항제1호에 따른 원룸형주택(아파트)은 3미터 이상]\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '원룸형 주택')],
          distanceM: '6',
        },
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '원룸형 주택')],
          distanceM: '3',
        },
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText: '아. 업무시설\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText: '• 1미터 이상',
      rules: [
        {uses: ['업무시설'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호자목',
      boundary: '인접대지경계선',
      facilityText:
        '자. 위락시설, 숙박시설(일반숙박시설에 한한다)\n다만, 상업지역에서 건축하는 경우 제외',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['위락시설', '일반숙박시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호차목',
      boundary: '인접대지경계선',
      facilityText: '차. 위험물저장 및 처리시설',
      criteriaText: '• 3미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '3'}],
    },
    {
      key: '제2호카목',
      boundary: '인접대지경계선',
      facilityText: '카. 자원순환 관련 시설, 묘지관련시설',
      criteriaText: '• 6미터 이상',
      rules: [{uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '6'}],
    },
    {
      key: '제2호타목',
      boundary: '인접대지경계선',
      facilityText:
        '타. 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외) 도축장․도계장',
      criteriaText:
        '• 5미터 이상 (법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물(신축,증축,개축 부대 처리시설 포함)의 경우에는 대지안의 공지 기준을 0.5미터 이상으로 적용)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies('기타', '축사(양잠·양봉·양어시설·곤충사육시설 제외)'),
          ],
          distanceM: '5',
        },
        {uses: ['도축장', '도계장'], distanceM: '5'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호파목',
      boundary: '인접대지경계선',
      facilityText: '파. 기타 모든 건축물',
      criteriaText: '• 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제34조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다. <개정 2016. 9. 12>\n[별표 4]\n대지안의 공지기준 (제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역\n: 1.5미터 이상\n• 준공업지역 외의 지역: 3미터 이상\n나. 판매시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다. 숙박시설(일반숙박시설은 제외한다),문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n라. 문화 및 집회시설(전시장 및 동‧식물원에 한함), 운수시설\n• 1,000제곱미터 이상\n• 3미터 이상\n마. 의료시설(종합병원에 한함)\n• 4미터 이상\n바. 공동주택\n• 아파트 : 6미터 이상[주택법시행령 제10조제1항제1호에 따른 원룸형주택(아파트)은 3미터 이상]\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n사. 업무시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1미터 이상\n아. 위락시설, 숙박시설(일반 숙박시설에 한한다)\n다만, 상업지역에서 건축하는 경우 제외\n• 2미터 이상\n자. 위험물저장 및 처리시설, 자원순환 관련 시설, 묘지관련시설, 동물 및 식물관련시설\n• 3미터 이상\n차. 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외)․도축장․도계장\n• 5미터 이상 (법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물(신축,증축,개축 부대 처리시설 포함)의 경우에는 대지안의 공지 기준을 1미터 이상으로 적용)\n※ 「국토의 계획 및 이용에 관한 법률」제49조에 따른 지구단위계획에서 건축선이 지정된 경우 이를 따른다.\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 3미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n다. 판매시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상\n• 2미터 이상\n라. 숙박시설(일반숙박시설은 제외한다),문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상\n• 2미터 이상\n마. 문화 및 집회시설(전시장 및 동‧식물원에 한함), 운수시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터 이상\n• 1.5미터 이상\n바. 의료시설(종합병원에 한함)\n다만, 상업지역에서 건축하는 경우 제외\n• 3미터 이상\n사. 공동주택\n다만, 상업지역에서 건축하는 경우 제외\n• 아파트 : 6미터 이상[주택법시행령 제10제1항제1호에 따른 원룸형주택(아파트)은 3미터 이상]\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n아. 업무시설\n다만, 상업지역에서 건축하는 경우 제외\n• 1미터 이상\n자. 위락시설, 숙박시설(일반숙박시설에 한한다)\n다만, 상업지역에서 건축하는 경우 제외\n• 1.5미터 이상\n차. 위험물저장 및 처리시설\n• 3미터 이상\n카. 자원순환 관련 시설, 묘지관련시설\n• 6미터 이상\n타. 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외) 도축장․도계장\n• 5미터 이상 (법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물(신축,증축,개축 부대 처리시설 포함)의 경우에는 대지안의 공지 기준을 0.5미터 이상으로 적용)\n파. 기타 모든 건축물\n• 0.5미터 이상\n비고) 제1호에 따른 건축물의 부속용도에 해당하는 건축물(건축법 시행령 제2조제12호 “부속건축물”에 한함)에 대해서는 위 기준의 2분의1을 적용한다.',
})
