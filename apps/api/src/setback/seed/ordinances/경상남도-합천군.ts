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

/** 합천군 건축 조례 제29조, 별표 3. 2026-12-25 법제처 원문(2025-12-18 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 합천군',
  sourceTitle: '합천군 건축 조례',
  sourceArticle: '제29조, 별표 3',
  officialId: '2093949',
  promulgationNo: '2909',
  effectiveFrom: '2025-12-18',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2093949',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역:\n3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」 에 따른 산업단지에서 건축하는 건축물은 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설',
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
        '라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적\n의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 교육\n연구시설, 위락시설중 유흥주점',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['운수시설', '의료시설', '교육연구시설', '유흥주점'],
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
        'ㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축물(단독주택, 제1종 근린생활시설, 제2종\n근린생활시설 제외한다)',
      criteriaText:
        '․1미터 이상 (한옥의 경우 에는 처마선 1미터 이상, 외벽선 1.5미터 이상)',
      rules: [
        {
          excludedUses: [
            '단독주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          isFallback: true,
          distanceM: '1',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        'ㆍ1미터 이상 (한옥의 경우 에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 건축물은 제외한다)',
      criteriaText:
        'ㆍ준공업지역: 1미터 이상\nㆍ준공업지역 외의 지역:\n1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용 도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 1,000 제곱미터 이상인 운수시설, 의료시설, 교육연구시설, 위락시설 중 유흥주점.',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: ['운수시설', '의료시설', '교육연구시설', '유흥주점'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택 (상업지역에 건축하는 공동주택은 제외한다.)',
      criteriaText:
        'ㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1.5미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖의 건축물(상업지역에 건축하는 건축물은 제외한다)',
      criteriaText:
        'ㆍ0.5미터 이상(한옥의 경 우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {excludedZones: COMMERCIAL_ZONES, isFallback: true, distanceM: '0.5'},
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '처마선',
          distanceM: '0.5',
        },
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          measuredFrom: '외벽선',
          distanceM: '1',
        },
      ],
    },
  ],
  sourceText:
    '제29조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄워야 하는 거리의 기준은 별표 3과 같다. 다만, 부속용도(경비실 및 수위실에 한한다)로서 10제곱미터 이하의 부속건축물은 이를 적용하지 아니한다. <개정 2009. 11. 16., 2012. 7. 16., 2014. 4. 22.> <단서신설 2012. 7. 16.>\n<개정안> <개정 2016.12.30.>\n별표 3\n대지안의 공지 기준\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역:\n3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」 에 따른 산업단지에서 건축하는 건축물은 제외한다)\nㆍ준공업지역: 1.5미터 이상\nㆍ준공업지역 외의 지역 :\n3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물로서 해당 용도로 쓰는 바닥면적\n의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 교육\n연구시설, 위락시설중 유흥주점\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 2미터 이상\n바. 그 밖에 건축물(단독주택, 제1종 근린생활시설, 제2종\n근린생활시설 제외한다)\n․1미터 이상 (한옥의 경우 에는 처마선 1미터 이상, 외벽선 1.5미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n<개정 2014.12.30>\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\nㆍ1미터 이상 (한옥의 경우 에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 건축물은 제외한다)\nㆍ준공업지역: 1미터 이상\nㆍ준공업지역 외의 지역:\n1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용 도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설 (여관 및 여인숙 제외한다), 문화 및 집회시설(전시장 및 동․식물원 제외한다) 및 종교시설\nㆍ1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 해당 용도로 쓰는 바닥면적의 합계가 1,000 제곱미터 이상인 운수시설, 의료시설, 교육연구시설, 위락시설 중 유흥주점.\nㆍ1.5미터 이상\n마. 공동주택 (상업지역에 건축하는 공동주택은 제외한다.)\nㆍ아파트: 3미터 이상\nㆍ연립주택: 2미터 이상\nㆍ다세대주택: 1.5미터 이상\n바. 그 밖의 건축물(상업지역에 건축하는 건축물은 제외한다)\nㆍ0.5미터 이상(한옥의 경 우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대하여는 건축조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(영 별표 1 제1호, 제2호 및 제17호부터 제19 호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용 되는 대지의 공지 기준 범위에서 “조례로 띄어야 하는 거리”는 0.5미터 이상으로 한다.',
})
