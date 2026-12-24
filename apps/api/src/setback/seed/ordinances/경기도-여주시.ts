import {
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 여주시 건축 조례 제34조, 별표 4. 2026-12-25 법제처 원문(2026-12-21 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 여주시',
  sourceTitle: '여주시 건축 조례',
  sourceArticle: '제34조, 별표 4',
  officialId: '2199755',
  promulgationNo: '1572',
  effectiveFrom: '2026-12-21',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2199755',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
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
      key: '제1호나목 1번째',
      boundary: '건축선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설\n• 1,000제곱미터 이상\n5,000제곱미터 미만',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          maxFloorAreaSqm: '5000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호나목 2번째',
      boundary: '건축선',
      facilityText:
        '나. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설\n• 5,000제곱미터 이상',
      criteriaText: '• 5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '5',
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText: '다. 공동주택',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 3미터 이상\n• 다세대주택 : 1미터 이상\n(단, 아파트 및 연립주택의 부대시설 및 복리시설로써 경비실, 관리사무소, 근린생활시설은 2미터 이상)',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '6',
          notes: [
            '부대시설과 복리시설인 경비실, 관리사무소, 근린생활시설은 2m 이상 띄웁니다.',
          ],
        },
        {
          uses: ['연립주택'],
          distanceM: '3',
          notes: [
            '부대시설과 복리시설인 경비실, 관리사무소, 근린생활시설은 2m 이상 띄웁니다.',
          ],
        },
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물 (공동주택 제외)',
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
        '나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText:
        '• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 2미터 이상',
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
      key: '제2호다목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '다. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동식물원 제외) 및 종교시설\n(다만, 상업지역에서 건축하는 경우 제외)\n• 1,000제곱미터 이상',
      criteriaText: '• 1.5미터 이상',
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
      key: '제2호다목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '다. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동식물원 제외) 및 종교시설\n(다만, 상업지역에서 건축하는 경우 제외)\n• 5,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호다목 3번째',
      boundary: '인접대지경계선',
      facilityText:
        '다. 공동주택\n(다만, 상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 경우 제외)',
      criteriaText:
        '• 아파트 : 6미터 이상\n• 연립주택 : 3미터 이상\n• 다세대주택 : 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
  ],
  sourceText:
    '제34조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.〈일부개정 2015. 3.31〉\n[별표 4] 〈일부개정 2015. 3.31〉〈일부개정 2016.12.20.〉 <일부개정 2025.9.30.>\n대지안의 공지기준(제34조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가. 공장, 창고\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1.5미터 이상\n• 준공업지역 외의 지역\n: 3미터 이상\n나. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동·식물원 제외), 종교시설\n• 1,000제곱미터 이상\n5,000제곱미터 미만\n• 3미터 이상\n• 5,000제곱미터 이상\n• 5미터 이상\n다. 공동주택\n• 아파트 : 6미터 이상\n• 연립주택 : 3미터 이상\n• 다세대주택 : 1미터 이상\n(단, 아파트 및 연립주택의 부대시설 및 복리시설로써 경비실, 관리사무소, 근린생활시설은 2미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용되는 바닥면적의 합계\n가. 전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나. 공장\n다만, 전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역 : 1미터 이상\n• 준공업지역 외의 지역\n: 2미터 이상\n다. 판매시설, 숙박시설(일반숙박시설은 제외), 문화 및 집회시설(전시장 및 동식물원 제외) 및 종교시설\n(다만, 상업지역에서 건축하는 경우 제외)\n• 1,000제곱미터 이상\n• 1.5미터 이상\n• 5,000제곱미터 이상\n• 3미터 이상\n다. 공동주택\n(다만, 상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 경우 제외)\n• 아파트 : 6미터 이상\n• 연립주택 : 3미터 이상\n• 다세대주택 : 1미터 이상\n※ 비 고 : 제1호가목 및 제2호나목 중 공장에 해당하는 건축물에 대해 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 영 별표 2 비고에서 정한 기간까지 법 제21조에 따른 착공신고를 하는 건축물에 대하여는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.',
})
