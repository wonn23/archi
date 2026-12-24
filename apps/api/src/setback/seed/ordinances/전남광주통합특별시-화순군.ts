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

/** 화순군 건축 조례 제28조, 별표 3. 2026-12-25 법제처 원문(2026-02-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 화순군',
  sourceTitle: '화순군 건축 조례',
  sourceArticle: '제28조, 별표 3',
  officialId: '2110423',
  promulgationNo: '3244',
  effectiveFrom: '2026-02-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2110423',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n3미터 이상',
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
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '·3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 당해용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 운수시설, 의료시설, 업무시설, 숙박시설 중 여관, 위락시설, 자동차관련시설',
      criteriaText: '·3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          conditions: [applies('기타', '여관')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '·아파트: 3미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1.5미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '3'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1.5'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 도로의 기능을 현저히 저해한다고 인정되어 위원회의 심의를 거친 건축물',
      criteriaText: '·1미터 이상',
      rules: [
        {
          conditions: [
            applies(
              '별도대상',
              '도로의 기능을 현저히 저해한다고 인정되어 위원회 심의를 거친 건축물',
            ),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: '·1미터 이상',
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
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n2.0미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
          },
          '1.5',
          '2',
        ),
      ],
    },
    {
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '·2.0미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '여관 또는 여인숙')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 당해용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 운수시설, 의료시설, 업무시설, 숙박시설 중 여관, 위락시설 및 자동차관련 시설',
      criteriaText: '·1.5미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '업무시설',
            '위락시설',
            '자동차 관련 시설',
          ],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['일반숙박시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여관')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)',
      criteriaText:
        '·아파트: 4미터 이상\n·연립주택: 2.0미터 이상\n·다세대주택: 1.5미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
  ],
  sourceText:
    '제28조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따른 건축선 및 인접 대지경계선으로부터 건축물의 각 부분(처마끝, 발코니 및 계단을 포함한다)까지 띄어야 하는 거리는 별표 3에서 정하는 바에 따른다.<개정 2014.9.24.>[본조 전면개정 2016.12.30.] <개정 2020.10.13.>\n■ 화순군 건축 조례 [별표 3] <개정 2016.12.30.>\n대지안의 공지 기준(제28조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·3미터 이상\n라. 다중이 이용하는 건축물로서 당해용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 운수시설, 의료시설, 업무시설, 숙박시설 중 여관, 위락시설, 자동차관련시설\n·3미터 이상\n마. 공동주택\n·아파트: 3미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1.5미터 이상\n바. 도로의 기능을 현저히 저해한다고 인정되어 위원회의 심의를 거친 건축물\n·1미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n·1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역:\n2.0미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·2.0미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 당해용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 운수시설, 의료시설, 업무시설, 숙박시설 중 여관, 위락시설 및 자동차관련 시설\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택은 제외한다)\n·아파트: 4미터 이상\n·연립주택: 2.0미터 이상\n·다세대주택: 1.5미터 이상\n※ 다만, 지구단위계획 등 관계 법령에 따라 대지 안의 공지에 관한 규정이 있는 경우에는 그에 따른다.\n※ 비고\n제1호에 따른 건축물의 부속용도(85㎡이하에 한함)에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준 범위에서 2분의 1까지 완화하여 적용할 수 있다. 다만, 최소 0.5미터 이상은 띄어야 한다.',
})
