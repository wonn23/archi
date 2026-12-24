import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 영암군 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2027-01-01 시행본)과 대조했다. 시행 전부터 쓴다(early-ordinances.ts). */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 영암군',
  sourceTitle: '영암군 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2193759',
  promulgationNo: '3067',
  effectiveFrom: '2027-01-01',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2193759',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText: '․준공업지역 : 1.5미터\n․준공업지역 외의 지역 : 3미터',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText: '․준공업지역 : 1.5미터\n․준공업지역 외의 지역 : 3미터',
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
        '다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
      criteriaText: '․3미터 이상',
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
        '라. 다중이 이용하는 건축물로서 연면적의 합계가 5천제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설과 영 제27조의2제1항제1호에 해당하는 건축물',
      criteriaText: '․3미터 이상',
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
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '업무시설', '숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText: '․아파트 : 4미터\n․연립주택 : 2미터\n․다세대주택 : 1미터',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: '․1미터',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText: '․준공업지역 : 1미터\n․준공업지역 외의 지역 : 1.5미터',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은\n제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '․1.5미터',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 연면적의 합계가 5천제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설과 영 제27조의2제1항제1호에 해당하는 건축물',
      criteriaText: '․1.5미터',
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
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['종교시설', '판매시설', '업무시설', '숙박시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText: '․아파트 : 4미터\n․연립주택 : 3미터\n․다세대주택 : 2미터',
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
      criteriaText: '․0.5미터',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제32조(대지 안의 공지)\n① 법 제58조 및 영 제80조의2에 따른 대지 안의 공지는 별표 3에서 정하는 거리 이상을 띄어야 한다. 다만, 지하층의 경우에는 그러하지 아니하다. <개정 2025. 7. 24.>\n② 제1항에도 불구하고 법 제59조에 따라 맞벽 건축 또는 연결복도를 설치하는 부분과 지구단위계획구역 안에서 건축선(이하 “건축한계선”이라 한다)을 별도로 지정한 대지에 건축하거나 용도변경 하는 경우에는 이를 적용하지 아니한다.\n【별표 3】<개정 2021. 4. 8.>\n대지안의 공지 기준(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역 : 1.5미터\n․준공업지역 외의 지역 : 3미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고는 제외한다)\n․준공업지역 : 1.5미터\n․준공업지역 외의 지역 : 3미터\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n․3미터 이상\n라. 다중이 이용하는 건축물로서 연면적의 합계가 5천제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설과 영 제27조의2제1항제1호에 해당하는 건축물\n․3미터 이상\n마. 공동주택\n․아파트 : 4미터\n․연립주택 : 2미터\n․다세대주택 : 1미터\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․1미터\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역 : 1미터\n․준공업지역 외의 지역 : 1.5미터\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은\n제외한다), 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n․1.5미터\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물은 제외한다)로서 연면적의 합계가 5천제곱미터 이상인 의료시설, 운동시설, 위락시설, 장례식장 및 관광휴게시설과 영 제27조의2제1항제1호에 해당하는 건축물\n․1.5미터\n마. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n․아파트 : 4미터\n․연립주택 : 3미터\n․다세대주택 : 2미터\n바. 그 밖의 건축물\n․0.5미터',
})
