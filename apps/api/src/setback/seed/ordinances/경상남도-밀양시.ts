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

/** 밀양시 건축 조례 제29조, 별표 2. 2026-12-25 법제처 원문(2024-02-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 밀양시',
  sourceTitle: '밀양시 건축 조례',
  sourceArticle: '제29조, 별표 2',
  officialId: '1909271',
  promulgationNo: '1702',
  effectiveFrom: '2024-02-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1909271',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 , 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상',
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
      criteriaText: 'ㆍ3미터 이상',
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
      facilityText: '라.「건축법 시행령」 제2조제17호에 따른\n다중이용 건축물',
      criteriaText: 'ㆍ3미터 이상',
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
        'ㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상',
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
        '바. 의료시설(정신병원, 격리병원에 한함), 장례식장, 위험물저장 및 처리시설(주유소의 독립된 주유시설은 1미터이상), 자동차관련시설, 동물 및 식물관련시설, 자원순환관련시설, 묘지관련시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: [
            '정신병원',
            '격리병원',
            '장례식장',
            '자동차 관련 시설',
            '동물 및 식물 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          distanceM: '3',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          distanceM: '3',
          notes: ['주유소의 독립된 주유시설은 1m 이상 띄웁니다.'],
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 연면적 5,000제곱미터 이상 건축물',
      criteriaText: 'ㆍ1미터 이상',
      rules: [{minFloorAreaSqm: '5000', distanceM: '1'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: 'ㆍ1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1미터 이상\nㆍ준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설.',
      criteriaText: 'ㆍ1.5미터 이상',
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
        '라.「건축법 시행령」 제2조제17호에 따른\n다중이용 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '2',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        'ㆍ아파트: 3미터 이상\nㆍ연립주택: 1.5미터 이상\nㆍ다세대주택: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 의료시설(정신병원, 격리병원에 한함), 장례식장, 위험물저장 및 처리시설, 자동차 관련시설, 동물 및 식물관련시설(마목에서 아목에 해당하는 것은 제외), 자원순환관련시설, 묘지관련시설',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {
          uses: [
            '정신병원',
            '격리병원',
            '장례식장',
            '위험물 저장 및 처리 시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          distanceM: '2',
        },
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            excludes('기타', '영 별표 1 제21호마목부터 아목까지의 시설'),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 연면적 5,000제곱미터 이상 건축물',
      criteriaText: 'ㆍ1미터 이상',
      rules: [{minFloorAreaSqm: '5000', distanceM: '1'}],
    },
  ],
  sourceText:
    '제29조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 띄어야 하는 거리는 별표 2와 같다. <개정 2012.3.22., 2017.2.9.>\n[별표 2]\n대지 공지 기준(제29조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 , 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ3미터 이상\n라.「건축법 시행령」 제2조제17호에 따른\n다중이용 건축물\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상\n바. 의료시설(정신병원, 격리병원에 한함), 장례식장, 위험물저장 및 처리시설(주유소의 독립된 주유시설은 1미터이상), 자동차관련시설, 동물 및 식물관련시설, 자원순환관련시설, 묘지관련시설\nㆍ3미터 이상\n사. 연면적 5,000제곱미터 이상 건축물\nㆍ1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터 이상(한옥의 경우에는 처마선 0.5미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\nㆍ준공업지역: 1미터 이상\nㆍ준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설.\nㆍ1.5미터 이상\n라.「건축법 시행령」 제2조제17호에 따른\n다중이용 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\nㆍ2미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ아파트: 3미터 이상\nㆍ연립주택: 1.5미터 이상\nㆍ다세대주택: 1미터 이상\n바. 의료시설(정신병원, 격리병원에 한함), 장례식장, 위험물저장 및 처리시설, 자동차 관련시설, 동물 및 식물관련시설(마목에서 아목에 해당하는 것은 제외), 자원순환관련시설, 묘지관련시설\nㆍ2미터 이상\n사. 연면적 5,000제곱미터 이상 건축물\nㆍ1미터 이상\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 띄어야 하는 거리를 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준을 2분의 1로 완화하여 적용한다. 다만, 최소 0.5미터 이상은 띄어야 한다.\n4) 제1호바목과 제2호 바목에 해당하는 동물 및 식물관련시설중 법률 제12516호「가축분뇨의 관리 및 이용에 관한 법률」부칙 제9조의 기간내에 무허가 축사를 적법화하는 경우 대지 공지 기준을 적용하지 아니 한다.',
})
