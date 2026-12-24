import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  floorsFrom,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 평창군 건축 조례 제20조, 별표 3. 2026-12-25 법제처 원문(2024-11-08 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 평창군',
  sourceTitle: '평창군 건축 조례',
  sourceArticle: '제20조, 별표 3',
  officialId: '1983083',
  promulgationNo: '2992',
  effectiveFrom: '2024-11-08',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1983083',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText: 'ㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터',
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
      criteriaText: 'ㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터',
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
      criteriaText: 'ㆍ 3미터',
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
        '라. 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설',
      criteriaText: 'ㆍ 3미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          conditions: [floorsFrom(6)],
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['종합병원', '일반업무시설', '위락시설'],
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
        'ㆍ 아파트 : 3미터\nㆍ 연립주택 : 2미터\nㆍ 다세대주택 : 1미터',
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
        '바. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 노유자시설, 운동시설, 일반숙박시설, 자동차 관련 시설, 분뇨 및 쓰레기 처리시설, 장례식장',
      criteriaText: 'ㆍ 2미터',
      rules: [
        {
          uses: [
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '일반숙박시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 위험물 저장 및 처리 시설',
      criteriaText: 'ㆍ 2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아.「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조2제1항에 따른 지역 안에서 건축하는 상가건물\n(1) 건축물의 대지가 도로(「건축법」 제2조제1항제11호에 따른 도로를 말한다. 이하 같다)와 3면 이상을 접하는 경우\n(2) 건축물의 대지가 도로와 2면 이하를 접하고 있는 경우',
      criteriaText: '․ 1.5미터 이상\n․ 2미터 이상',
      rules: [
        {
          conditions: [
            applies(
              '별도대상',
              '전통시장 정비구역의 상가건물(도로와 3면 이상 접함)',
            ),
          ],
          distanceM: '1.5',
        },
        {
          conditions: [
            applies(
              '별도대상',
              '전통시장 정비구역의 상가건물(도로와 2면 이하로 접함)',
            ),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        'ㆍ 1미터(한옥의 경우에는 처마선 : 0.5미터, 외벽선 : 1미터)',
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
      criteriaText: 'ㆍ 준공업지역 : 1미터\nㆍ 준공업지역 외의 지역 : 1.5미터',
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
      criteriaText: 'ㆍ 2미터',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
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
        '라. 상업지역이 아닌 지역에 건축하는 건축물로서 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설',
      criteriaText: 'ㆍ 2미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(6)],
          distanceM: '2',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        },
        {
          uses: ['종합병원', '일반업무시설', '위락시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)',
      criteriaText:
        'ㆍ 아파트 : 3미터\nㆍ 연립주택 : 2미터\nㆍ 다세대주택 : 1미터',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 노유자시설, 운동시설, 일반숙박시설, 자동차 관련 시설, 분뇨 및 쓰레기 처리시설, 장례식장',
      criteriaText: 'ㆍ 2미터',
      rules: [
        {
          uses: [
            '교육연구시설',
            '노유자시설',
            '운동시설',
            '일반숙박시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 위험물 저장 및 처리 시설',
      criteriaText: 'ㆍ 2미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '2'}],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText:
        '아.「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조2제1항에 따른 지역 안에서 건축하는 상가건물',
      criteriaText: '․ 1미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '전통시장 정비구역의 상가건물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호자목',
      boundary: '인접대지경계선',
      facilityText: '자. 그 밖에 건축물',
      criteriaText: 'ㆍ 0.5미터',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제20조 (대지 안의 공지) 건축물을 건축하거나 용도변경하는 경우에는 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 별표 3에서 정하는 거리 이상을 띄워야 한다.\n평창군 건축 조례 [별표 3] <개정 2024. 10. 4.>\n대지 안의 공지 기준 (제20조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\nㆍ 준공업지역 : 1.5미터\nㆍ 준공업지역 외의 지역 : 3미터\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 3미터\n라. 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설\nㆍ 3미터\n마. 공동주택\nㆍ 아파트 : 3미터\nㆍ 연립주택 : 2미터\nㆍ 다세대주택 : 1미터\n바. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 노유자시설, 운동시설, 일반숙박시설, 자동차 관련 시설, 분뇨 및 쓰레기 처리시설, 장례식장\nㆍ 2미터\n사. 위험물 저장 및 처리 시설\nㆍ 2미터\n아.「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조2제1항에 따른 지역 안에서 건축하는 상가건물\n(1) 건축물의 대지가 도로(「건축법」 제2조제1항제11호에 따른 도로를 말한다. 이하 같다)와 3면 이상을 접하는 경우\n(2) 건축물의 대지가 도로와 2면 이하를 접하고 있는 경우\n․ 1.5미터 이상\n․ 2미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ 1미터(한옥의 경우에는 처마선 : 0.5미터, 외벽선 : 1미터)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\nㆍ 준공업지역 : 1미터\nㆍ 준공업지역 외의 지역 : 1.5미터\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\nㆍ 2미터\n라. 상업지역이 아닌 지역에 건축하는 건축물로서 6층 이상인 건축물(공동주택은 제외한다)과 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설(여객용 시설만 해당한다), 의료시설 중 종합병원, 업무시설 중 일반업무시설 및 위락시설\nㆍ 2미터\n마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)\nㆍ 아파트 : 3미터\nㆍ 연립주택 : 2미터\nㆍ 다세대주택 : 1미터\n바. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 교육연구시설, 노유자시설, 운동시설, 일반숙박시설, 자동차 관련 시설, 분뇨 및 쓰레기 처리시설, 장례식장\nㆍ 2미터\n사. 위험물 저장 및 처리 시설\nㆍ 2미터\n아.「전통시장 및 상점가 육성을 위한 특별법 시행령」제31조2제1항에 따른 지역 안에서 건축하는 상가건물\n․ 1미터 이상\n자. 그 밖에 건축물\nㆍ 0.5미터\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2011년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대하여는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 대지의 공지 기준을 0.5미터 이상으로 한다. <신설 2016. 12. 30>',
})
