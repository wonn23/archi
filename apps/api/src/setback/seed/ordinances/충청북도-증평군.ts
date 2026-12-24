import {
  byIndustrialZone,
  defineSetbackRules,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 증평군 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2026-05-08 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 증평군',
  sourceTitle: '증평군 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2152453',
  promulgationNo: '1267',
  effectiveFrom: '2026-05-08',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2152453',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '3000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 그 밖의 시설',
      criteriaText:
        'ㆍ위험물저장 및 처리시설 : 6미터 이상\nㆍ자원순환관련시설 : 3미터 이상\nㆍ동물관련시설 : 3미터 이상\nㆍ묘지관련시설 : 3미터 이상',
      rules: [
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '6'},
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText:
        'ㆍ단독주택 : 1미터 이상\nㆍ단독주택 외의 건축물\n: 2미터 이상',
      rules: [
        {
          uses: ['단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          excludedUses: ['공동주택', '단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에서 건축하는 건축물을 제외한다)',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['종합병원', '관광숙박시설'],
          minFloorAreaSqm: '3000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택을 제외한다)',
      criteriaText:
        'ㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖의 모든 건축물',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제32조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하는 경우에 건축선(법 제46조에 따른 건축선을 말한다.) 및 인접 대지경계선(대지와 대지 사이에 공원, 철도, 하천, 광장, 공공공지, 녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다.)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3]\n대지 안의 공지 기준\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고를 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 2미터 이상\n바. 그 밖의 시설\nㆍ위험물저장 및 처리시설 : 6미터 이상\nㆍ자원순환관련시설 : 3미터 이상\nㆍ동물관련시설 : 3미터 이상\nㆍ묘지관련시설 : 3미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ단독주택 : 1미터 이상\nㆍ단독주택 외의 건축물\n: 2미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역\n: 3미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 종합병원 및 관광숙박시설(상업지역에서 건축하는 건축물을 제외한다)\nㆍ3미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택을 제외한다)\nㆍ아파트 : 6미터 이상\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 2미터 이상\n바. 그 밖의 모든 건축물\nㆍ0.5미터 이상',
})
