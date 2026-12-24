import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 하남시 건축 조례 제31조, 별표 3. 2026-12-25 법제처 원문(2025-10-02 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 하남시',
  sourceTitle: '하남시 건축 조례',
  sourceArticle: '제31조, 별표 3',
  officialId: '2076419',
  promulgationNo: '2464',
  effectiveFrom: '2025-10-02',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2076419',
  items: [
    {
      key: '건축선 1번',
      boundary: '건축선',
      facilityText:
        '1. 공장\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장은 제외한다.)\n5백 제곱미터 이상',
      criteriaText:
        '3미터 이상(다만, 준공업지역에서 건축하는 경우에는 1.5미터 이상)\n모든 건축선',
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
      key: '인접대지경계선 1번',
      boundary: '인접대지경계선',
      facilityText:
        '1. 공장\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장은 제외한다.)\n5백 제곱미터 이상',
      criteriaText:
        '2미터 이상(다만, 준공업지역에서 건축하는 경우에는 1미터 이상)\n인접 대지경계선',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1',
          '2',
        ),
      ],
    },
    {
      key: '건축선 2번',
      boundary: '건축선',
      facilityText:
        '2. 창고\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장, 창고를 제외한다.)\n5백 제곱미터 이상',
      criteriaText:
        '3미터 이상(다만, 준공업지역에서 건축하는 경우에는 1.5미터 이상)\n모든 건축선',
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
      key: '인접대지경계선 2번',
      boundary: '인접대지경계선',
      facilityText:
        '2. 창고\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장, 창고를 제외한다.)\n5백 제곱미터 이상',
      criteriaText: '1미터 이상\n인접 대지경계선',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 3번',
      boundary: '건축선',
      facilityText:
        '3. 판매시설, 숙박시설(여관 및 여인숙을 제외한다). 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다), 종교시설\n모든 지역\n1천 제곱미터 이상',
      criteriaText: '3미터 이상\n모든 건축선',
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
      key: '인접대지경계선 3번',
      boundary: '인접대지경계선',
      facilityText:
        '3. 판매시설, 숙박시설(여관 및 여인숙을 제외한다). 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다), 종교시설\n모든 지역\n1천 제곱미터 이상',
      criteriaText:
        '1.5\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '건축선 4번',
      boundary: '건축선',
      facilityText:
        '4. 다중 이용건축물 중\n운수 시설 중 여객용 시설,\n의료시설 중 종합병원,\n숙박시설 중 관광숙박시설,\n16층 이상 건축물\n모든 지역\n5천 제곱미터 이상 또는\n16층 이상',
      criteriaText: '3미터 이상\n모든 건축선',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '인접대지경계선 4번',
      boundary: '인접대지경계선',
      facilityText:
        '4. 다중 이용건축물 중\n운수 시설 중 여객용 시설,\n의료시설 중 종합병원,\n숙박시설 중 관광숙박시설,\n16층 이상 건축물\n모든 지역\n5천 제곱미터 이상 또는\n16층 이상',
      criteriaText:
        '1.5미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '건축선 5번',
      boundary: '건축선',
      facilityText: '5. 공동주택\n모든 지역\n아파트\n연립주택\n다세대',
      criteriaText: '3미터\n이상\n2미터\n이상\n1미터\n이상\n모든 건축선',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '인접대지경계선 5번',
      boundary: '인접대지경계선',
      facilityText: '5. 공동주택\n모든 지역\n아파트\n연립주택\n다세대',
      criteriaText:
        '3미터\n이상\n2미터\n이상\n1미터\n이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '건축선 6번',
      boundary: '건축선',
      facilityText:
        '6. 전용주거지역에서 건축하는 건축물(공동주택을 제외한다)\n모든 지역',
      criteriaText: '1미터 이상\n모든 건축선',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 6번',
      boundary: '인접대지경계선',
      facilityText:
        '6. 전용주거지역에서 건축하는 건축물(공동주택을 제외한다)\n모든 지역',
      criteriaText: '1미터 이상\n인접 대지경계선',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 7번',
      boundary: '건축선',
      facilityText:
        '7. 시장 정비사업 구역 내에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장 정비사업으로 시행하는 상가건물\n일반주거지역, 준주거지역, 준공업지역, 상업지역\n1천 제곱미터 이상',
      criteriaText:
        'ㆍ 대지가 도로와 3면 이상 접하는 경우 : 1.5미터 이상\nㆍ 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상\n모든 건축선',
      rules: [
        {
          minFloorAreaSqm: '1000',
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
          minFloorAreaSqm: '1000',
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
      key: '인접대지경계선 7번',
      boundary: '인접대지경계선',
      facilityText:
        '7. 시장 정비사업 구역 내에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장 정비사업으로 시행하는 상가건물\n일반주거지역, 준주거지역, 준공업지역, 상업지역\n1천 제곱미터 이상',
      criteriaText:
        '1미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        {
          minFloorAreaSqm: '1000',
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
    {
      key: '건축선 8번',
      boundary: '건축선',
      facilityText: '8. 그 밖의 건축물\n모든 지역',
      criteriaText: '1미터 이상\n모든 건축선',
      rules: [{isFallback: true, distanceM: '1'}],
    },
    {
      key: '인접대지경계선 8번 1번째',
      boundary: '인접대지경계선',
      facilityText: '8. 그 밖의 건축물\n모든 지역',
      criteriaText:
        '1,000제곱미터 이상 1미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({
          minFloorAreaSqm: '1000',
          isFallback: true,
          distanceM: '1',
        }),
      ],
    },
    {
      key: '인접대지경계선 8번 2번째',
      boundary: '인접대지경계선',
      facilityText: '8. 그 밖의 건축물\n모든 지역',
      criteriaText:
        '1,000제곱미터 미만 0.5미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({
          maxFloorAreaSqm: '1000',
          isFallback: true,
          distanceM: '0.5',
        }),
      ],
    },
  ],
  sourceText:
    '제31조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3 에서 정하는 바에 의한다. <개정 2024. 1. 11.>\n② 「국토의 계획 및 이용에 관한 법률」 제50조 및 제51조에 따라 지구단위계획에 의거 건축한계선 등이 지정되어 강화된 경우에만 지구단위계획에 따른다. <개정 2024. 1. 11.>\n[별표 3] <개정 2025.10.2.>\n대지 안의 공지 기준(제31조 관련)\n용 도\n지역 구분\n띄어야 하는 거리\n적용 대상\n1. 공장\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장은 제외한다.)\n5백 제곱미터 이상\n적용 대상\n3미터 이상(다만, 준공업지역에서 건축하는 경우에는 1.5미터 이상)\n모든 건축선\n2미터 이상(다만, 준공업지역에서 건축하는 경우에는 1미터 이상)\n인접 대지경계선\n2. 창고\n모든 지역(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 산업단지에서 건축하는 공장, 창고를 제외한다.)\n5백 제곱미터 이상\n적용 대상\n3미터 이상(다만, 준공업지역에서 건축하는 경우에는 1.5미터 이상)\n모든 건축선\n1미터 이상\n인접 대지경계선\n3. 판매시설, 숙박시설(여관 및 여인숙을 제외한다). 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다), 종교시설\n모든 지역\n1천 제곱미터 이상\n적용 대상\n3미터 이상\n모든 건축선\n1.5\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n4. 다중 이용건축물 중\n운수 시설 중 여객용 시설,\n의료시설 중 종합병원,\n숙박시설 중 관광숙박시설,\n16층 이상 건축물\n모든 지역\n5천 제곱미터 이상 또는\n16층 이상\n적용 대상\n3미터 이상\n모든 건축선\n1.5미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n5. 공동주택\n모든 지역\n아파트\n연립주택\n다세대\n적용 대상\n3미터\n이상\n2미터\n이상\n1미터\n이상\n모든 건축선\n3미터\n이상\n2미터\n이상\n1미터\n이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n6. 전용주거지역에서 건축하는 건축물(공동주택을 제외한다)\n모든 지역\n1미터 이상\n모든 건축선\n1미터 이상\n인접 대지경계선\n7. 시장 정비사업 구역 내에서 「전통시장 및 상점가 육성을 위한 특별법」에 따른 시장 정비사업으로 시행하는 상가건물\n일반주거지역, 준주거지역, 준공업지역, 상업지역\n1천 제곱미터 이상\n적용 대상\nㆍ 대지가 도로와 3면 이상 접하는 경우 : 1.5미터 이상\nㆍ 대지가 도로와 2면 이하로 접하는 경우 : 2미터 이상\n모든 건축선\n1미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n8. 그 밖의 건축물\n모든 지역\n1미터 이상\n모든 건축선\n1,000제곱미터 이상 1미터 이상\n인접 대지경계선\n(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n1,000제곱미터 미만 0.5미터 이상',
})
