import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 제천시 건축 조례 제31조, 별표 4. 2026-12-25 법제처 원문(2026-11-27 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 제천시',
  sourceTitle: '제천시 건축 조례',
  sourceArticle: '제31조, 별표 4',
  officialId: '2190453',
  promulgationNo: '2237',
  effectiveFrom: '2026-11-27',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2190453',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n4미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '4',
        ),
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고 (전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n4미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '4',
        ),
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다), 종교시설',
      criteriaText: '- 5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '5',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 다중이용건축물',
      criteriaText: '- 5미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '5',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '5',
        },
        {conditions: [floorsFrom(16)], distanceM: '5'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '- 아파트 : 5미터 이상\n- 연립주택 : 2미터이상\n- 다세대주택 : 2미터이상',
      rules: [
        {uses: ['아파트'], distanceM: '5'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖의 건축조례로 정하는 건축물<개정2017.11.03.>\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설(법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조에 따라 같은 조 제1항 각 호에 따른 기간 내에 「가축분뇨의 관리 및 이용에 관한 법률」 제11조에 따른 허가 또는 변경허가를 받거나 신고 또는 변경신고를 하려는 배출시설(처리시설을 포함한다)의 경우에는 제외한다.)\n▪ 자원순환관련시설\n▪ 묘지관련시설\n▪ 장례식장\n▪ 한옥',
      criteriaText:
        '- 5미터 이상\n- 2미터 이상\n- 5미터 이상\n- 5미터 이상\n- 6미터 이상\n- 1미터 이상',
      rules: [
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '5'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '2',
          notes: ['무허가 축사 적법화 대상 배출시설은 제외됩니다.'],
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '5'},
        {uses: ['장례식장'], distanceM: '6'},
        {conditions: [applies('별도대상', '한옥')], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n3미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설',
      criteriaText: '- 4미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '4',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '- 4미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '4',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '4',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '4',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '4',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '- 아파트 : 5미터 이상\n- 연립주택 : 3미터 이상\n- 다세대주택 : 2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '5'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖의 건축조례로 정하는 건축물<개정 2017.11.03.>\n▪ 다가구주택\n▪ 다중주택\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설\n▪ 장례식장\n▪ 한옥',
      criteriaText:
        '- 1미터 이상\n- 1미터 이상\n- 2미터 이상\n- 2미터 이상(법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조에 따라 같은 조 제1항 각 호에 따른 기간 내에 「가축분뇨의 관리 및 이용에 관한 법률」 제11조에 따른 허가 또는 변경허가를 받거나 신고 또는 변경신고를 하려는 배출시설(처리시설을 포함한다)의 경우에는 0.5미터 이상)\n- 5미터 이상\n- 5미터 이상\n- 6미터 이상\n- 1미터 이상',
      rules: [
        {uses: ['다가구주택', '다중주택'], distanceM: '1'},
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '2'},
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [excludes('기타', '식물 관련 시설')],
          distanceM: '2',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 적법화 대상 배출시설')],
          distanceM: '0.5',
        },
        {uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '5'},
        {uses: ['장례식장'], distanceM: '6'},
        {conditions: [applies('별도대상', '한옥')], distanceM: '1'},
      ],
    },
  ],
  sourceText:
    '제31조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다. <개정 2017. 11. 3.>\n\n[전문개정 2015. 3. 20]\n【별표 4】〈개정 2015. 3. 20., 2016.6.10., 2017.11.03〉\n대지안의 공지기준(제31조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준의 범위\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장 (전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n4미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고 (전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n4미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다), 종교시설\n- 5미터 이상\n라. 다중이용건축물\n- 5미터 이상\n마. 공동주택\n- 아파트 : 5미터 이상\n- 연립주택 : 2미터이상\n- 다세대주택 : 2미터이상\n바. 그 밖의 건축조례로 정하는 건축물<개정2017.11.03.>\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설(법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조에 따라 같은 조 제1항 각 호에 따른 기간 내에 「가축분뇨의 관리 및 이용에 관한 법률」 제11조에 따른 허가 또는 변경허가를 받거나 신고 또는 변경신고를 하려는 배출시설(처리시설을 포함한다)의 경우에는 제외한다.)\n▪ 자원순환관련시설\n▪ 묘지관련시설\n▪ 장례식장\n▪ 한옥\n- 5미터 이상\n- 2미터 이상\n- 5미터 이상\n- 5미터 이상\n- 6미터 이상\n- 1미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리<개정2017.11.03.>\n대상 건축물\n건축기준의 범위\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n- 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 :\n3미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n- 4미터 이상\n라. 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n- 4미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n- 아파트 : 5미터 이상\n- 연립주택 : 3미터 이상\n- 다세대주택 : 2미터 이상\n바. 그 밖의 건축조례로 정하는 건축물<개정 2017.11.03.>\n▪ 다가구주택\n▪ 다중주택\n▪ 위험물저장 및 처리시설\n▪ 동물관련시설\n▪ 자원순환 관련 시설\n▪ 묘지관련시설\n▪ 장례식장\n▪ 한옥\n- 1미터 이상\n- 1미터 이상\n- 2미터 이상\n- 2미터 이상(법률 제12516호 가축분뇨의 관리 및 이용에 관한 법률 일부개정법률 부칙 제9조에 따라 같은 조 제1항 각 호에 따른 기간 내에 「가축분뇨의 관리 및 이용에 관한 법률」 제11조에 따른 허가 또는 변경허가를 받거나 신고 또는 변경신고를 하려는 배출시설(처리시설을 포함한다)의 경우에는 0.5미터 이상)\n- 5미터 이상\n- 5미터 이상\n- 6미터 이상\n- 1미터 이상\n비고 : 부속건축물은 영 별표 2의 “건축조례에서 정하는 건축기준”의 최소기준 이상으로 한다.',
})
