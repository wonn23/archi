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

/** 논산시 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2026-12-21 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 논산시',
  sourceTitle: '논산시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2199515',
  promulgationNo: '2092',
  effectiveFrom: '2026-12-21',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199515',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱\n미터 이상',
      criteriaText:
        '• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역 : 3미터 이상',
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
      facilityText:
        '나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱\n미터 이상',
      criteriaText: '• 3미터 이상',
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
      key: '제1호다목 1번째',
      boundary: '건축선',
      facilityText:
        '다. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•500제곱미터 ~\n1,000제곱미터미만',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '2',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '500',
          maxFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호다목 2번째',
      boundary: '건축선',
      facilityText:
        '다. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•1,000제곱미터이상~2,000\n미만제곱미터미만',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '3',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호다목 3번째',
      boundary: '건축선',
      facilityText:
        '다. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n• 2,000제곱\n미터 이상',
      criteriaText: '• 4미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '4',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '2000', distanceM: '4'},
      ],
    },
    {
      key: '제1호다목 4번째',
      boundary: '건축선',
      facilityText:
        '다. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•가축분뇨의 관리 및 이용에 관한 법률[법률제12516호,2014.03.24.일부개정]부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우',
      criteriaText: '• 1미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 공동주택',
      criteriaText:
        '• 아파트 : 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '2'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 위락시설, 의료시설,\n운동시설, 자동차관련\n시설 중 정비공장,\n관광휴게시설, 장례식장\n• 1,000제곱\n미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: [
            '위락시설',
            '의료시설',
            '운동시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '정비공장')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 위락시설, 수련시설',
      criteriaText: '•1.5미터 이상',
      rules: [{uses: ['위락시설', '수련시설'], distanceM: '1.5'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택 제외)',
      criteriaText: '• 1미터 이상',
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱\n미터 이상',
      criteriaText:
        '• 준공업지역 :\n1미터 이상\n• 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외) 종교시설\n• 1,000제곱\n미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '라. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•500제곱미터 ~1,000제곱미터 미만',
      criteriaText: '• 2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '500',
          maxFloorAreaSqm: '1000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '2',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '500',
          maxFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '라. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•1,000제곱미터이상~2,000\n미만제곱미터미만',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '3',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '2000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호라목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '라. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n• 2,000제곱\n미터 이상',
      criteriaText: '• 4미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '축사 또는 가축시설')],
          distanceM: '4',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '2000', distanceM: '4'},
      ],
    },
    {
      key: '제2호라목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '라. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•가축분뇨의 관리 및 이용에 관한 법률[법률제12516호,2014.03.24.일부개정]부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우',
      criteriaText: '• 0.5미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 개선대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택\n다만 상업지역에서\n건축하는 경우 제외',
      criteriaText:
        '• 아파트 : 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 :\n1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 위락시설, 의료시설,\n운동시설, 자동차관련\n시설 중 정비공장,\n관광휴게시설, 장례식장\n• 500제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
      rules: [
        {
          uses: [
            '위락시설',
            '의료시설',
            '운동시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '500',
          distanceM: '1.5',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '500',
          conditions: [applies('기타', '정비공장')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 위락시설, 수련시설',
      criteriaText: '• 1.5미터 이상',
      rules: [{uses: ['위락시설', '수련시설'], distanceM: '1.5'}],
    },
  ],
  sourceText:
    '제34조(대지안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n② 제1항에도 불구하고 건축물의 부속용도에 대하여는 이를 적용하지 않는다.(신설 2016.12.30)\n【별표 4】(개정 2016.12.30.)(개정 2017.6.20.)\n대지안의 공지기준(제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의\n각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고시설\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱\n미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역 : 3미터 이상\n나. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동‧식물원 제외), 종교시설\n• 1,000제곱\n미터 이상\n• 3미터 이상\n다. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•500제곱미터 ~\n1,000제곱미터미만\n• 2미터 이상\n•1,000제곱미터이상~2,000\n미만제곱미터미만\n• 3미터 이상\n• 2,000제곱\n미터 이상\n• 4미터 이상\n•가축분뇨의 관리 및 이용에 관한 법률[법률제12516호,2014.03.24.일부개정]부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우\n• 1미터 이상\n라. 공동주택\n• 아파트 : 2미터 이상\n• 연립주택 : 2미터 이상\n• 다세대주택 : 1미터 이상\n마. 위락시설, 의료시설,\n운동시설, 자동차관련\n시설 중 정비공장,\n관광휴게시설, 장례식장\n• 1,000제곱\n미터 이상\n• 3미터 이상\n바. 위락시설, 수련시설\n•1.5미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의\n각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물\n(공동주택 제외)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱\n미터 이상\n• 준공업지역 :\n1미터 이상\n• 준공업지역 외의 지역 : 1.5미터 이상\n다. 판매시설, 숙박시설(여관 및 여인숙은 제외), 문화 및 집회시설(전시장 및 동․식물원 제외) 종교시설\n• 1,000제곱\n미터 이상\n• 1.5미터 이상\n라. 동물 및 식물관련시설 중 (축사ㆍ가축시설ㆍ도축장․도계장) 당해 용도에 사용되는 바닥면적의 합계 (2동 이상의 경우 합계를 말함)\n•500제곱미터 ~1,000제곱미터 미만\n• 2미터 이상\n•1,000제곱미터이상~2,000\n미만제곱미터미만\n• 3미터 이상\n• 2,000제곱\n미터 이상\n• 4미터 이상\n•가축분뇨의 관리 및 이용에 관한 법률[법률제12516호,2014.03.24.일부개정]부칙 제8조 및 제9조의 규정에 따른 무허가 축사 개선대상 건축물의 경우\n• 0.5미터 이상\n마. 공동주택\n다만 상업지역에서\n건축하는 경우 제외\n• 아파트 : 2미터 이상\n• 연립주택 : 1.5미터 이상\n• 다세대주택 :\n1미터 이상\n바. 위락시설, 의료시설,\n운동시설, 자동차관련\n시설 중 정비공장,\n관광휴게시설, 장례식장\n• 500제곱미터 이상\n• 1.5미터 이상\n사. 위락시설, 수련시설\n• 1.5미터 이상',
})
