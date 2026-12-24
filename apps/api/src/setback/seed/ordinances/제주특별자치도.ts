import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 제주특별자치도 건축 조례 제27조, 별표 6. 2026-12-25 법제처 원문(2026-12-23 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '제주특별자치도',
  sourceTitle: '제주특별자치도 건축 조례',
  sourceArticle: '제27조, 별표 6',
  officialId: '2201677',
  promulgationNo: '4400',
  effectiveFrom: '2026-12-23',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2201677',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․ 준공업지역: 1.5미터 이상\n․ 준공업 외의 지역: 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '․ 준공업지역: 1.5미터 이상\n․ 준공업 외의 지역: 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외),의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장 다만, 상업지역에 건축하는 건축물은 제외한다.',
      criteriaText: '․ 3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '종합병원',
            '격리병원',
            '운동시설',
            '교육연구시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택, 오피스텔',
      criteriaText:
        '⋅아파트: 3미터 이상(처마에서는 2.5미터 이상)\n⋅오피스텔: 3미터 이상(처마에서는 2.5미터 이상). 다만, 10미터 미만 도로에 접한 부분에 한함\n⋅연립주택: 2미터 이상(처마에서는 1.5미터 이상)\n⋅다세대주택: 1미터 이상(처마에서는 0.5미터 이상). 다만, 3세대 이상에 한함.',
      rules: [
        {uses: ['아파트'], distanceM: '3', measuredFrom: '외벽선'},
        {uses: ['아파트'], distanceM: '2.5', measuredFrom: '처마선'},
        {
          uses: ['오피스텔'],
          conditions: [applies('도로접면', '너비 10m 미만 도로')],
          distanceM: '3',
          measuredFrom: '외벽선',
        },
        {
          uses: ['오피스텔'],
          conditions: [applies('도로접면', '너비 10m 미만 도로')],
          distanceM: '2.5',
          measuredFrom: '처마선',
        },
        {uses: ['연립주택'], distanceM: '2', measuredFrom: '외벽선'},
        {uses: ['연립주택'], distanceM: '1.5', measuredFrom: '처마선'},
        {
          uses: ['다세대주택'],
          conditions: [applies('기타', '3세대 이상')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['다세대주택'],
          conditions: [applies('기타', '3세대 이상')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 다중․다가구주택, 기숙사',
      criteriaText:
        '⋅1미터 이상(처마에서는 0.5미터 이상). 다만, 3가구 이상에 한함.',
      rules: [
        {
          uses: ['다중주택', '다가구주택', '기숙사'],
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['다중주택', '다가구주택', '기숙사'],
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '․ 준공업지역: 1미터 이상\n․ 준공업지역 외의 지역: 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러를 설치한 것은 제외한다.',
      criteriaText: '․1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외), 의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장. 다만, 상업지역에서 건축하는 건축물로서 스프링클러를 설치한 것은 제외한다.',
      criteriaText: '․ 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: [
            '운수시설',
            '종합병원',
            '격리병원',
            '운동시설',
            '교육연구시설',
            '장례식장',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장, 운전학원 또는 정비학원')],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택, 오피스텔. 다만 상업지역에서 건축하는 건축물로서 스프링클러나 이와 비슷한 자동식 소화설비를 설치한 것은 제외.',
      criteriaText:
        '⋅아파트: 3미터 이상(처마에서는 2.5미터 이상)\n⋅연립주택, 오피스텔: 2미터 이상(처마에서는 1.5미터 이상).\n⋅다세대주택: 1미터 이상(처마에서는 0.5미터 이상). 다만, 3세대 이상에 한함.',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          distanceM: '3',
          measuredFrom: '외벽선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          distanceM: '2.5',
          measuredFrom: '처마선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택', '오피스텔'],
          distanceM: '2',
          measuredFrom: '외벽선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택', '오피스텔'],
          distanceM: '1.5',
          measuredFrom: '처마선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [applies('기타', '3세대 이상')],
          distanceM: '1',
          measuredFrom: '외벽선',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [applies('기타', '3세대 이상')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 다중⋅다가구주택(상업지역 제외), 기숙사',
      criteriaText:
        '⋅1미터 이상(처마에서는 0.5미터 이상). 다만, 3가구 이상에 한함.',
      rules: [
        {
          uses: ['다중주택', '다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['다중주택', '다가구주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          uses: ['기숙사'],
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
        {
          uses: ['기숙사'],
          conditions: [applies('기타', '3가구 이상')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
  ],
  sourceText:
    '제27조(대지안의 공지) 제주특별법 제408조제2항 및 법 제58조에 따라 건축선(법 제46조제1항에 따른 건축선을 말한다) 및 인접 대지경계선(대지와 대지 사이에 공원, 철도, 하천, 광장, 공공공지, 녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 6과 같다. <개정 2016.11.23.>[전문개정 2013.7.26.]\n[별표 6] <개정 2025.12.31.>\n대지안의 공지 기준(제27조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상건축물\n건축물의 각 부분까지 띄어야 할 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․ 준공업지역: 1.5미터 이상\n․ 준공업 외의 지역: 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n․ 준공업지역: 1.5미터 이상\n․ 준공업 외의 지역: 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설\n․ 3미터 이상\n라. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외),의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장 다만, 상업지역에 건축하는 건축물은 제외한다.\n․ 3미터 이상\n마. 공동주택, 오피스텔\n⋅아파트: 3미터 이상(처마에서는 2.5미터 이상)\n⋅오피스텔: 3미터 이상(처마에서는 2.5미터 이상). 다만, 10미터 미만 도로에 접한 부분에 한함\n⋅연립주택: 2미터 이상(처마에서는 1.5미터 이상)\n⋅다세대주택: 1미터 이상(처마에서는 0.5미터 이상). 다만, 3세대 이상에 한함.\n바. 다중․다가구주택, 기숙사\n⋅1미터 이상(처마에서는 0.5미터 이상). 다만, 3가구 이상에 한함.\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상건축물\n건축물의 각 부분까지 띄어야 할 거리\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n․ 1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n․ 준공업지역: 1미터 이상\n․ 준공업지역 외의 지역: 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설, 문화 및 집회시설(전시장 및 동․식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물로서 스프링클러를 설치한 것은 제외한다.\n․1.5미터 이상\n라. 해당용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 자동차관련시설(주차장, 운전․정비학원제외), 의료시설(종합병원, 격리병원에 한함), 운동시설, 교육연구시설, 장례식장. 다만, 상업지역에서 건축하는 건축물로서 스프링클러를 설치한 것은 제외한다.\n․ 1.5미터 이상\n마. 공동주택, 오피스텔. 다만 상업지역에서 건축하는 건축물로서 스프링클러나 이와 비슷한 자동식 소화설비를 설치한 것은 제외.\n⋅아파트: 3미터 이상(처마에서는 2.5미터 이상)\n⋅연립주택, 오피스텔: 2미터 이상(처마에서는 1.5미터 이상).\n⋅다세대주택: 1미터 이상(처마에서는 0.5미터 이상). 다만, 3세대 이상에 한함.\n바. 다중⋅다가구주택(상업지역 제외), 기숙사\n⋅1미터 이상(처마에서는 0.5미터 이상). 다만, 3가구 이상에 한함.\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지, 2016년 7월 1일부터 2019년 6월 30일까지 및 2021년 11월 2일부터 2024년 11월 1일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 해당하는 건축물(시행령 별표 1 제1호, 제2호 및 제17호부터 제19호까지의 건축물은 제외한다)이 너비가 20미터 이상인 도로를 포함하여 2개 이상의 도로에 접한 경우로서 너비가 20미터 이상인 도로(도로와 접한 공공공지 및 녹지를 포함한다)면에 접한 건축물에 대해서는 건축선으로부터 건축물까지 띄어야 하는 거리를 적용하지 않는다.\n3) 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 건축위원회 심의를 거쳐 0.5미터 이상으로 완화하여 적용할 수 있다.\n4) 2024년 10월 16일 이전 건축허가된 생활숙박시설을 오피스텔로 용도변경 하는 건축물에 대하여는 「제주특별자치도 건축 조례」 제2조에 따른 제주특별자치도건축위원회의 심의를 거쳐 화재안전에 지장이 없는 범위에서 완화하여 적용할 수 있다.',
})
