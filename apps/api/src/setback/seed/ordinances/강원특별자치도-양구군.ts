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

/** 양구군 건축조례 제36조, 별표 2. 2026-12-25 법제처 원문(2025-12-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 양구군',
  sourceTitle: '양구군 건축조례',
  sourceArticle: '제36조, 별표 2',
  officialId: '2094589',
  promulgationNo: '2852',
  effectiveFrom: '2025-12-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2094589',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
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
      facilityText:
        '라. 다중이 이용하는 건축물로서 영 제2조제17호에서 정하는 건축물',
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
        'ㆍ아파트: 4미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖의 건축물로서 영 제2조 제17의2호에서 정하는 준다중이용 건축물',
      criteriaText:
        'ㆍ1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상 )',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '종합병원',
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '관광숙박시설',
            '위락시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1',
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '종합병원',
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '관광숙박시설',
            '위락시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: [
            '종교시설',
            '판매시설',
            '종합병원',
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '관광숙박시설',
            '위락시설',
            '관광 휴게시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies('기타', '여객용 시설'),
            applies('별도대상', '한옥'),
          ],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [
            applies('기타', '여객용 시설'),
            applies('별도대상', '한옥'),
          ],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        '·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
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
        '·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '·1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 영 제2조제17호에서 정하는 건축물',
      criteriaText: '·1.5미터 이상',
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
        '·아파트: 4미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '4'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 모든 건축물',
      criteriaText:
        '·0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제36조 (대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다. 다만, 다른법령 등에 따라 건축지정선이나 건축한계선 등 이와 비슷한 선이 지정된 경우와 2006년 5월 9일 이전에 건축허가를 받았거나 건축신고를 한 건축물을 용도변경하는 경우에는 별표 2의 규정을 적용하지 아니한다.\n[별표 2]<개정 2025.12.19.>\n대지 안의 공지기준(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 영 제2조제17호에서 정하는 건축물\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트: 4미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1미터 이상\n바. 그 밖의 건축물로서 영 제2조 제17의2호에서 정하는 준다중이용 건축물\nㆍ1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상 )\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n·1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 영 제2조제17호에서 정하는 건축물\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n·아파트: 4미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상\n바. 그 밖에 모든 건축물\n·0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n※ 비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지, 2016년 7월 1일부터 2019년 6월 30일까지 또는 2021년 11월 2일부터 2024년 11월 1일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위의 2분의1로 완화하여 적용할 수 있다. 다만, 최소 0.5미터 이상은 띄어야 한다.',
})
