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
  GENERAL_RESIDENTIAL_ZONES,
  INDUSTRIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 청주시 건축 조례 제33조, 별표 4. 2026-12-25 법제처 원문(2026-04-10 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 청주시',
  sourceTitle: '청주시 건축 조례',
  sourceArticle: '제33조, 별표 4',
  officialId: '2122075',
  promulgationNo: '1775',
  effectiveFrom: '2026-04-10',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2122075',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
      criteriaText:
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상',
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
        '·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상',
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
        '라. 다중이 이용하는 건축물(영 제2조제17호에 의한 다중이용건축물)',
      criteriaText: '·3미터 이상',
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
        '·아파트: 6미터 이상\n(부속용도: 3미터 이상)\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '6',
          notes: ['부속용도는 3m 이상 띄웁니다.'],
        },
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목 1번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n해당용도로 쓰는 바닥면적의 합계가 1,500제곱미터 이상인 업무시설 및 일반숙박시설',
      criteriaText: '·2미터 이상',
      rules: [
        {
          uses: ['업무시설', '일반숙박시설'],
          minFloorAreaSqm: '1500',
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호바목 2번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n격리병원, 묘지관련시설, 장례식장',
      criteriaText: '·6미터 이상',
      rules: [
        {uses: ['격리병원', '묘지 관련 시설', '장례식장'], distanceM: '6'},
      ],
    },
    {
      key: '제1호바목 3번째',
      boundary: '건축선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물\n자원순환시설',
      criteriaText: '·공업지역: 3미터 이상\n·그 밖의 지역: 6미터 이상',
      rules: [
        {uses: ['자원순환 관련 시설'], zones: INDUSTRIAL_ZONES, distanceM: '3'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: INDUSTRIAL_ZONES,
          distanceM: '6',
        },
      ],
    },
    {
      key: '제1호바목 4번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n자동차관련시설\n(다만, 주차장법 제2조 제11호의 “주차전용건축물”은 제외한다)',
      criteriaText: '·주거지역: 3미터 이상\n·그 밖의 지역: 1미터 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차전용건축물')],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차전용건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호바목 5번째',
      boundary: '건축선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n위험물저장및처리시설',
      criteriaText: '·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)',
      criteriaText: '·단독주택: 1미터 이상\n·그 밖의 용도: 2미터 이상',
      rules: [
        {
          uses: ['단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          excludedUses: ['공동주택', '단독주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)으로서 건축조례로 정하는 건축물',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 영 제2조제17호에 의한 다중이용건축물',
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
        '·아파트: 6미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목 1번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물\n묘지관련시설',
      criteriaText: '·6미터 이상',
      rules: [{uses: ['묘지 관련 시설'], distanceM: '6'}],
    },
    {
      key: '제2호바목 2번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물\n격리병원, 장례식장',
      criteriaText: '·4미터 이상',
      rules: [{uses: ['격리병원', '장례식장'], distanceM: '4'}],
    },
    {
      key: '제2호바목 3번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물\n자원순환관련시설',
      criteriaText: '·공업지역: 4미터 이상\n·그 밖의 지역: 6미터 이상',
      rules: [
        {uses: ['자원순환 관련 시설'], zones: INDUSTRIAL_ZONES, distanceM: '4'},
        {
          uses: ['자원순환 관련 시설'],
          excludedZones: INDUSTRIAL_ZONES,
          distanceM: '6',
        },
      ],
    },
    {
      key: '제2호바목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n자동차관련시설\n(다만, 주차장법 제2조 제11호의 “주차전용건축물”은 제외한다)',
      criteriaText: '·주거지역: 3미터 이상\n·그 밖의 지역: 2미터 이상',
      rules: [
        {
          uses: ['자동차 관련 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차전용건축물')],
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [excludes('기타', '주차전용건축물')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목 5번째',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖에 건축조례로 정하는 건축물\n위험물저장및처리시설',
      criteriaText: '·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '4',
        },
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목 6번째',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축조례로 정하는 건축물\n그 밖의 건축물',
      criteriaText: '·0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제33조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선(대지와 대지 사이에 공원, 철도, 하천, 광장, 공공공지, 녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n[별표 4]\n대지의 공지기준 (제33조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·3미터 이상\n라. 다중이 이용하는 건축물(영 제2조제17호에 의한 다중이용건축물)\n·3미터 이상\n마. 공동주택\n·아파트: 6미터 이상\n(부속용도: 3미터 이상)\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상\n바. 그 밖에 건축조례로 정하는 건축물\n해당용도로 쓰는 바닥면적의 합계가 1,500제곱미터 이상인 업무시설 및 일반숙박시설\n·2미터 이상\n격리병원, 묘지관련시설, 장례식장\n·6미터 이상\n자원순환시설\n·공업지역: 3미터 이상\n·그 밖의 지역: 6미터 이상\n자동차관련시설\n(다만, 주차장법 제2조 제11호의 “주차전용건축물”은 제외한다)\n·주거지역: 3미터 이상\n·그 밖의 지역: 1미터 이상\n위험물저장및처리시설\n·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택은 제외한다)\n·단독주택: 1미터 이상\n·그 밖의 용도: 2미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)으로서 건축조례로 정하는 건축물\n·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·1.5미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 영 제2조제17호에 의한 다중이용건축물\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n·아파트: 6미터 이상\n·연립주택: 2미터 이상\n·다세대주택: 1미터 이상\n바. 그 밖에 건축조례로 정하는 건축물\n묘지관련시설\n·6미터 이상\n격리병원, 장례식장\n·4미터 이상\n자원순환관련시설\n·공업지역: 4미터 이상\n·그 밖의 지역: 6미터 이상\n자동차관련시설\n(다만, 주차장법 제2조 제11호의 “주차전용건축물”은 제외한다)\n·주거지역: 3미터 이상\n·그 밖의 지역: 2미터 이상\n위험물저장및처리시설\n·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상\n그 밖의 건축물\n·0.5미터 이상',
})
