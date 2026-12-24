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

/** 완도군 건축 조례 제31조, 별표 3. 2026-12-25 법제처 원문(2026-11-27 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 완도군',
  sourceTitle: '완도군 건축 조례',
  sourceArticle: '제31조, 별표 3',
  officialId: '2190801',
  promulgationNo: '3267',
  effectiveFrom: '2026-11-27',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2190801',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 공장(전용공업지역, 일반\n공업지역 또는 ｢산업입지 및 개발에 관한\n법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 창고(전용공업지역, 일반 공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000\n제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설 (전시장 및 동․식물원은 제외한다) 및 종교 시설',
      criteriaText: '․ 3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 연면적의 합계가 5,000제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: [
            '의료시설',
            '운동시설',
            '위락시설',
            '장례식장',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '․ 아파트 : 4미터 이상\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터 이상\n․ 기숙사 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
        {uses: ['기숙사'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 가목부터 마목 외의 용도로써 연면적 5,000제곱미터 이상,\n묘지관련시설',
      criteriaText: '․ 3미터 이상\n․ 4미터 이상',
      rules: [
        {minFloorAreaSqm: '5000', isFallback: true, distanceM: '3'},
        {uses: ['묘지 관련 시설'], distanceM: '4'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동\n주택을 제외한다)',
      criteriaText: '․ 1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 공장(전용공업지역 및\n일반공업지역 또는 ｢산업입지 및 개발에\n관한 법률｣에 따른 산업단지에서 건축하는\n공장은 제외한다)',
      criteriaText:
        '․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물\n로서 해당 용도로 쓰는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설\n(여관 및 여인숙을 제외한다), 문화 및\n집회시설(전시장 및 동․식물원을 제외한다)\n및 종교시설',
      criteriaText: '․ 1.5미터 이상',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축\n하는 건축물은 제외한다)로서 연면적의\n합계가 5천 제곱미터 이상인 의료시설,\n운동시설, 위락시설, 장례식장 및 관광\n휴게시설',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        {
          uses: [
            '의료시설',
            '운동시설',
            '위락시설',
            '장례식장',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동\n주택을 제외한다)',
      criteriaText:
        '․ 아파트 : 4미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '4'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '2'},
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖의 건축물',
      criteriaText:
        '․ 0.5미터 이상(한옥의 경우에는 처마선\n0.5미터, 외벽선 1미터)',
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
    '제31조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다. 다만, 지하층의 경우에는 그러하지 아니하다.(개정 2015. 3. 17) (개정 2016. 12. 30.)\n② 제1항에도 불구하고 법 제59조에 따라 맞벽 건축 또는 연결복도를 설치하는 부분과 지구단위계획구역 안에서 건축선(이하 “건축한계선”이라 한다)을 따로 지정한 대지에 건축하거나 용도변경하는 경우에는 이를 적용하지 아니한다.\n[별표 3]\n대지 안의 공지기준(제31조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 공장(전용공업지역, 일반\n공업지역 또는 ｢산업입지 및 개발에 관한\n법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 창고(전용공업지역, 일반 공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고는 제외한다)\n․ 준공업지역 : 1.5미터 이상\n․ 준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000\n제곱미터 이상인 판매시설, 숙박시설(여관 및 여인숙은 제외한다), 문화 및 집회시설 (전시장 및 동․식물원은 제외한다) 및 종교 시설\n․ 3미터 이상\n라. 다중이 이용하는 건축물로서 연면적의 합계가 5,000제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설\n․ 3미터 이상\n마. 공동주택\n․ 아파트 : 4미터 이상\n․ 연립주택 : 2미터 이상\n․ 다세대주택 : 1미터 이상\n․ 기숙사 : 1미터 이상\n바. 그 밖에 가목부터 마목 외의 용도로써 연면적 5,000제곱미터 이상,\n묘지관련시설\n․ 3미터 이상\n․ 4미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동\n주택을 제외한다)\n․ 1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500\n제곱미터 이상인 공장(전용공업지역 및\n일반공업지역 또는 ｢산업입지 및 개발에\n관한 법률｣에 따른 산업단지에서 건축하는\n공장은 제외한다)\n․ 준공업지역 : 1미터 이상\n․ 준공업지역 외의 지역 : 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물\n로서 해당 용도로 쓰는 바닥면적의 합계가\n1,000제곱미터 이상인 판매시설, 숙박시설\n(여관 및 여인숙을 제외한다), 문화 및\n집회시설(전시장 및 동․식물원을 제외한다)\n및 종교시설\n․ 1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축\n하는 건축물은 제외한다)로서 연면적의\n합계가 5천 제곱미터 이상인 의료시설,\n운동시설, 위락시설, 장례식장 및 관광\n휴게시설\n․ 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 공동\n주택을 제외한다)\n․ 아파트 : 4미터 이상\n․ 연립주택 : 3미터 이상\n․ 다세대주택 : 2미터 이상\n바. 그 밖의 건축물\n․ 0.5미터 이상(한옥의 경우에는 처마선\n0.5미터, 외벽선 1미터)\n비고\n제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지기준 범위의 2분의1로 완화하여 적용한다.',
})
