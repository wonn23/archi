import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 춘천시 건축 조례 제32조, 별표 2. 2026-12-25 법제처 원문(2026-10-01 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 춘천시',
  sourceTitle: '춘천시 건축 조례',
  sourceArticle: '제32조, 별표 2',
  officialId: '2175005',
  promulgationNo: '2077',
  effectiveFrom: '2026-10-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2175005',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: '- 3미터(준공업지역에서 건축하는 경우에는 1.5미터) 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 창고는 제외한다)',
      criteriaText: '- 3미터(준공업지역에서 건축하는 경우에는 1.5미터) 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: '- 3미터 이상',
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
      facilityText: '라. 다중이용 건축물',
      criteriaText: '- 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {conditions: [floorsFrom(16)], distanceM: '3'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아파트: 6미터 이상\n- 연립주택: 3미터 이상\n- 다세대주택: 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 시가지경관지구 안의 건축물',
      criteriaText: '- 2미터 이상',
      rules: [
        {conditions: [applies('구역', '시가지경관지구')], distanceM: '2'},
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 위험물 저장 및 처리 시설',
      criteriaText: '- 3미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '3'}],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2에 따라 건축하는 상가건물 중 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설\n(1) 건축물의 대지가 도로(「건축법」 제2조제1항제11호에 의한 도로를 말한다. 이하 같다)와 3면 이상을 접하는 경우\n(2) 건축물의 대지가 도로와 2면 이하를 접하는 경우',
      criteriaText: '- 1.5미터 이상\n2미터 이상',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies('별도대상', '시장정비사업 상가건물(도로와 3면 이상 접함)'),
          ],
          distanceM: '1.5',
        },
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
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
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)',
      criteriaText: '- 1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: '- 1.5미터(준공업지역에서 건축하는 경우에는 1미터) 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: '- 1.5미터 이상',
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
        '라. 다중이용 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '- 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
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
        '- 아파트: 6미터 이상\n- 연립주택: 1.5미터 이상\n- 다세대주택: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 위험물 저장 및 처리 시설',
      criteriaText: '- 2미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2에 따라 건축하는 상가건물 중 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설 다만, 상업지역에서 건축하는 건축물은 제외한다.',
      criteriaText: '1미터 이상',
      rules: [
        {
          uses: ['판매시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText:
        '아. 그 밖의 모든 건축물\n단, 법 제59조 적용 건축물은 제외한다.',
      criteriaText: '- 0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제32조(대지안의 공지) 법 제58조에 따른 건축선 및 인접 대지경계선으로부터 별표 2에서 정하는 거리 이상을 띄어야 한다.\n[별표 2] <개정 2025.11.20.>\n대지 안의 공지(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n조례로 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장은 제외한다)\n- 3미터(준공업지역에서 건축하는 경우에는 1.5미터) 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 창고는 제외한다)\n- 3미터(준공업지역에서 건축하는 경우에는 1.5미터) 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n- 3미터 이상\n라. 다중이용 건축물\n- 3미터 이상\n마. 공동주택\n- 아파트: 6미터 이상\n- 연립주택: 3미터 이상\n- 다세대주택: 1미터 이상\n바. 시가지경관지구 안의 건축물\n- 2미터 이상\n사. 위험물 저장 및 처리 시설\n- 3미터 이상\n아. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2에 따라 건축하는 상가건물 중 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설\n(1) 건축물의 대지가 도로(「건축법」 제2조제1항제11호에 의한 도로를 말한다. 이하 같다)와 3면 이상을 접하는 경우\n(2) 건축물의 대지가 도로와 2면 이하를 접하는 경우\n- 1.5미터 이상\n2미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n조례로 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)\n- 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에 건축하는 공장은 제외한다)\n- 1.5미터(준공업지역에서 건축하는 경우에는 1미터) 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n- 1.5미터 이상\n라. 다중이용 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n- 1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n- 아파트: 6미터 이상\n- 연립주택: 1.5미터 이상\n- 다세대주택: 1미터 이상\n바. 위험물 저장 및 처리 시설\n- 2미터 이상\n사. 「전통시장 및 상점가 육성을 위한 특별법」 제53조의2에 따라 건축하는 상가건물 중 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설 다만, 상업지역에서 건축하는 건축물은 제외한다.\n1미터 이상\n아. 그 밖의 모든 건축물\n단, 법 제59조 적용 건축물은 제외한다.\n- 0.5미터 이상\n비고\n제1호에 따른 건축물(공장, 창고, 판매시설, 종교시설)의 1층의 부속용도인 경우\n건축선 및 인접 대지경계선으로부터 1미터 이상 이격하여 건축할 수 있다.',
})
