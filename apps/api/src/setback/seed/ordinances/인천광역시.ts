import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 인천광역시 건축 조례 제27조, 별표 2. 2026-12-25 법제처 원문(2026-07-13 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '인천광역시',
  sourceTitle: '인천광역시 건축 조례',
  sourceArticle: '제27조, 별표 2',
  officialId: '2150259',
  promulgationNo: '7764',
  effectiveFrom: '2026-07-13',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2150259',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가\n1) 공장, 창고\n2) 전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상',
      criteriaText: '• 준공업지역: 1.5미터 이상\n• 기타 지역: 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '창고시설'],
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
        '나\n1) 판매시설\n2) 숙박시설(일반숙박시설은 제외)\n3) 문화 및 집회시설(전시장\n및 동‧식물원 제외)\n4) 종교시설\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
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
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다\n다중이 이용하는 건축물로서\n다음의 건축물\n1) 운수시설\n2) 의료시설(종합병원에 한 한다)\n3) 장례식장\n• 1,000제곱미터 이상',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['운수시설', '종합병원', '장례식장'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라\n공동주택',
      criteriaText:
        '• 아파트: 6미터 이상\n(다만, 「주택법」 제2조에 따른 도시형생활주택(아파트) 및 리모델링하는 아파트와 「도시 및 주거환경정비법」, 「도시재정비촉진을 위한 특별법」, 및 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 아파트: 3미터 이상)\n• 연립주택: 2미터 이상\n• 다세대주택: 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          conditions: [
            excludes(
              '기타',
              '도시형 생활주택, 리모델링 또는 정비사업의 아파트',
            ),
          ],
          distanceM: '6',
        },
        {
          uses: ['아파트'],
          conditions: [
            applies('기타', '도시형 생활주택, 리모델링 또는 정비사업의 아파트'),
          ],
          distanceM: '3',
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호마목 1번째',
      boundary: '건축선',
      facilityText:
        '마\n1) 500제곱미터 이상인 자동차관련시설(주차장, 세차장, 운전학원 및 정비학원 제외). 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외',
      criteriaText: '• 3미터 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [
            excludes('기타', '주차장, 세차장, 운전학원 또는 정비학원'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목 2번째',
      boundary: '건축선',
      facilityText: '마\n2) 위험물 저장 및 처리시설',
      criteriaText: '• 3미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '3'}],
    },
    {
      key: '제1호마목 3번째',
      boundary: '건축선',
      facilityText: '마\n3) 한옥',
      criteriaText: '• 처마선 1미터 이상,\n외벽선 2미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가\n전용주거지역에 건축하는 건축물 (공동주택 제외)',
      criteriaText: '• 1미터 이상',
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
        '나\n공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외)\n• 500제곱미터\n이상',
      criteriaText: '• 준공업지역: 1미터 이상\n• 기타 지역: 1.5미터 이상',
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
        '다\n1) 판매시설\n2) 숙박시설(일반숙박시설은 제외)\n3) 문화 및 집회시설(전시장 및 동‧식물원 제외)\n4) 종교시설\n5) 1)～4)는 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터\n이상',
      criteriaText: '• 1.5미터 이상',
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
        '라\n다중이 이용하는 건축물로서 다음의 건축물. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외\n1) 운수시설\n2) 의료시설(종합병원에 한 한다)\n3) 장례식장',
      criteriaText: '• 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['운수시설', '종합병원', '장례식장'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마\n공동주택. 다만, 상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외',
      criteriaText:
        '• 아파트: 3미터 이상\n(다만, 도시형생활주택: 2미터 이상)\n• 연립주택: 1.5미터 이상\n• 다세대주택: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          excludedUses: ['도시형생활주택'],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['도시형생활주택'],
          excludedUses: ['연립주택', '다세대주택'],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바\n그 밖에 영 별표2 제2호바목에 따라 정하는 다음의 건축물\n1) 500제곱미터 이상인 자동차관련시설(주차장, 세차장, 운전학원 및 정비학원 제외). 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외\n2) 위험물 저장 및 처리시설\n3) 한옥',
      criteriaText:
        '• 1미터 이상\n• 1미터 이상\n• 처마선 0.5미터 이상,\n외벽선 2미터 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [
            excludes('기타', '주차장, 세차장, 운전학원 또는 정비학원'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1',
        },
        {uses: ['위험물 저장 및 처리 시설'], distanceM: '1'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '2',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제27조 (대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 2와 같다.<신설 2007-06-18, 2009-10-05, 2016-02-22>\n[별표 2] <개정 2023.4.17.>\n대지 안의 공지 기준(제27조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분\n까지 띄어야 할 거리\n용 도\n당해 용도로 사용되는\n바닥면적의 합계\n가\n1) 공장, 창고\n2) 전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외\n• 500제곱미터 이상\n• 준공업지역: 1.5미터 이상\n• 기타 지역: 3미터 이상\n나\n1) 판매시설\n2) 숙박시설(일반숙박시설은 제외)\n3) 문화 및 집회시설(전시장\n및 동‧식물원 제외)\n4) 종교시설\n• 1,000제곱미터 이상\n• 3미터 이상\n다\n다중이 이용하는 건축물로서\n다음의 건축물\n1) 운수시설\n2) 의료시설(종합병원에 한 한다)\n3) 장례식장\n• 1,000제곱미터 이상\n• 3미터 이상\n라\n공동주택\n• 아파트: 6미터 이상\n(다만, 「주택법」 제2조에 따른 도시형생활주택(아파트) 및 리모델링하는 아파트와 「도시 및 주거환경정비법」, 「도시재정비촉진을 위한 특별법」, 및 「빈집 및 소규모주택 정비에 관한 특례법」에 따른 아파트: 3미터 이상)\n• 연립주택: 2미터 이상\n• 다세대주택: 1미터 이상\n마\n그 밖에 영 별표2 제1호바목에 따라 정하는 다음의 건축물\n1) 500제곱미터 이상인 자동차관련시설(주차장, 세차장, 운전학원 및 정비학원 제외). 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외\n• 3미터 이상\n2) 위험물 저장 및 처리시설\n• 3미터 이상\n3) 한옥\n• 처마선 1미터 이상,\n외벽선 2미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대 상 건 축 물\n건축물의 각 부분까지\n띄어야 할 거리\n용 도\n당해 용도로 사용 되는\n바닥면적의 합계\n가\n전용주거지역에 건축하는 건축물 (공동주택 제외)\n• 1미터 이상\n나\n공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외)\n• 500제곱미터\n이상\n• 준공업지역: 1미터 이상\n• 기타 지역: 1.5미터 이상\n다\n1) 판매시설\n2) 숙박시설(일반숙박시설은 제외)\n3) 문화 및 집회시설(전시장 및 동‧식물원 제외)\n4) 종교시설\n5) 1)～4)는 상업지역에서 건축하는 경우 제외\n• 1,000제곱미터\n이상\n• 1.5미터 이상\n라\n다중이 이용하는 건축물로서 다음의 건축물. 다만, 상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외\n1) 운수시설\n2) 의료시설(종합병원에 한 한다)\n3) 장례식장\n• 1.5미터 이상\n마\n공동주택. 다만, 상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외\n• 아파트: 3미터 이상\n(다만, 도시형생활주택: 2미터 이상)\n• 연립주택: 1.5미터 이상\n• 다세대주택: 1미터 이상\n바\n그 밖에 영 별표2 제2호바목에 따라 정하는 다음의 건축물\n1) 500제곱미터 이상인 자동차관련시설(주차장, 세차장, 운전학원 및 정비학원 제외). 다만, 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우 제외\n2) 위험물 저장 및 처리시설\n3) 한옥\n• 1미터 이상\n• 1미터 이상\n• 처마선 0.5미터 이상,\n외벽선 2미터 이상',
})
