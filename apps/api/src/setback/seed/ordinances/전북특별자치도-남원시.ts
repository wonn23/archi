import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 남원시 건축 조례 제31조, 별표 4. 2026-12-25 법제처 원문(2026-12-18 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 남원시',
  sourceTitle: '남원시 건축 조례',
  sourceArticle: '제31조, 별표 4',
  officialId: '2198267',
  promulgationNo: '2333',
  effectiveFrom: '2026-12-18',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2198267',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '▪ 준공업지역 : 1.5미터 이상\n▪ 준공업지역 외의 지역 : 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '▪ 준공업지역 : 1.5미터 이상\n▪ 준공업지역 외의 지역 : 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가\n1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설,',
      criteriaText: '▪ 3미터 이상',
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
        '라. 전통시장 및 상점가 육성을 위한 특별법 시행령 제31조의2 일반주거지역, 준주거지역, 준공업지역 및 상업지역 내 상가건물',
      criteriaText:
        '▪ 건축물의 대지가 도로와 3면 이상 접하는 경우 : 1.5미터 이상\n▪ 건축물의 대지가 도로와 2면 이하 접하는 경우 : 2미터 이상',
      rules: [
        {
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
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설 중 여객용 시설, 의료시설 중 종합병원, 교육연구시설 중 학원, 노유자시설, 운동시설, 숙박시설(일반숙박시설에 한정함)',
      criteriaText: '▪ 3미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '2000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['종합병원', '학원', '노유자시설', '운동시설', '일반숙박시설'],
          minFloorAreaSqm: '2000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 공동주택(부대시설 및 복리시설은 제외한다)',
      criteriaText:
        '▪ 아파트 3미터 이상\n▪ 연립 2미터 이상\n▪ 다세대주택 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '3',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['연립주택'],
          distanceM: '2',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['다세대주택'],
          distanceM: '1',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축물 중 바닥면적의 합계가\n1천제곱미터 이상의 건축물',
      criteriaText:
        '▪ 1미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'},
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          minFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '▪ 1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '▪ 준공업지역 : 1미터 이상\n▪ 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '▪ 1.5미터 이상',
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
        '라. 전통시장 및 상점가 육성을 위한 특별법 시행령 제31조의2 일반주거지역, 준주거지역, 준공업지역 및 상업지역 내 상가건물',
      criteriaText: '▪ 1미터 이상',
      rules: [
        {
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
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설 중 여객용 시설, 의료시설 중 종합병원, 교육연구시설 중 학원, 노유자 시설, 운동시설, 숙박시설(일반 숙박시설에 한정함). 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '▪ 1.5미터 이상',
      rules: [
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
        {
          uses: ['종합병원', '학원', '노유자시설', '운동시설', '일반숙박시설'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택. 다만, 부대시설 및 복리시설과 상업지역에서 건축하는 공동주택을 제외한다.',
      criteriaText:
        '▪ 아파트 3미터 이상\n▪ 연립 1.5미터 이상\n▪ 다세대주택 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['연립주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
          notes: ['부대시설과 복리시설은 제외됩니다.'],
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 모든 건축물. 다만 맞벽건축물은 제외한다.',
      criteriaText:
        '▪ 0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {
          isFallback: true,
          distanceM: '0.5',
          notes: ['맞벽건축물은 제외됩니다.'],
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제31조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4에서 정하는 바에 따른다. <개정 2010.4.27>\n[별표 4] <개정 2010.4.27., 2014.4.2., 2017.6.16., 2025.7.18.>\n대지 안의 공지기준(제31조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n▪ 준공업지역 : 1.5미터 이상\n▪ 준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가\n500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n▪ 준공업지역 : 1.5미터 이상\n▪ 준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가\n1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설,\n▪ 3미터 이상\n라. 전통시장 및 상점가 육성을 위한 특별법 시행령 제31조의2 일반주거지역, 준주거지역, 준공업지역 및 상업지역 내 상가건물\n▪ 건축물의 대지가 도로와 3면 이상 접하는 경우 : 1.5미터 이상\n▪ 건축물의 대지가 도로와 2면 이하 접하는 경우 : 2미터 이상\n마. 다중이 이용하는 건축물로서 당해 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설 중 여객용 시설, 의료시설 중 종합병원, 교육연구시설 중 학원, 노유자시설, 운동시설, 숙박시설(일반숙박시설에 한정함)\n▪ 3미터 이상\n바. 공동주택(부대시설 및 복리시설은 제외한다)\n▪ 아파트 3미터 이상\n▪ 연립 2미터 이상\n▪ 다세대주택 1미터 이상\n사. 그 밖에 건축물 중 바닥면적의 합계가\n1천제곱미터 이상의 건축물\n▪ 1미터 이상(한옥의 경우에는 처마선\n0.5미터 이상, 외벽선 1미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n용도 및 지역 내 대상 건축물\n건축기준의 범위\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n▪ 1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n▪ 준공업지역 : 1미터 이상\n▪ 준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\n▪ 1.5미터 이상\n라. 전통시장 및 상점가 육성을 위한 특별법 시행령 제31조의2 일반주거지역, 준주거지역, 준공업지역 및 상업지역 내 상가건물\n▪ 1미터 이상\n마. 다중이 이용하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 2천제곱미터 이상인 운수시설 중 여객용 시설, 의료시설 중 종합병원, 교육연구시설 중 학원, 노유자 시설, 운동시설, 숙박시설(일반 숙박시설에 한정함). 다만, 상업지역에서 건축하는 건축물을 제외한다.\n▪ 1.5미터 이상\n바. 공동주택. 다만, 부대시설 및 복리시설과 상업지역에서 건축하는 공동주택을 제외한다.\n▪ 아파트 3미터 이상\n▪ 연립 1.5미터 이상\n▪ 다세대주택 1미터 이상\n사. 그 밖에 모든 건축물. 다만 맞벽건축물은 제외한다.\n▪ 0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물은 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준을 2분의 1로 완화하여 적용한다.',
})
