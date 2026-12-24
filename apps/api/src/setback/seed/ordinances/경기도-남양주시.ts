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
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 남양주시 건축 조례 제27조, 별표 3. 2026-12-25 법제처 원문(2026-11-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 남양주시',
  sourceTitle: '남양주시 건축 조례',
  sourceArticle: '제27조, 별표 3',
  officialId: '2188431',
  promulgationNo: '2561',
  effectiveFrom: '2026-11-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2188431',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '․준공업지역 :\n1.5미터 이상(부속용도 건축물의 경우 1미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n․준공업지역 외의 지역 :\n3미터 이상(부속용도 건축물의 경우 1.5미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: [
              '부속용도 건축물은 준공업지역에서 1m, 그 밖의 지역에서 1.5m 이상 띄웁니다. 보도와 접하면 0.5m 이상입니다.',
            ],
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)',
      criteriaText:
        '․준공업지역 :\n1.5미터 이상(부속용도 건축물의 경우 1미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n․준공업지역 외의 지역 :\n3미터 이상(부속용도 건축물의 경우 1.5미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: [
              '부속용도 건축물은 준공업지역에서 1m, 그 밖의 지역에서 1.5m 이상 띄웁니다. 보도와 접하면 0.5m 이상입니다.',
            ],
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설',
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
      facilityText: '라. 영 제2조제17호에서 정하는 다중이용건축물',
      criteriaText: '․3미터 이상',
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
        '․아파트 : 3미터 이상\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상',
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
        '바. 그 밖에 건축물(일반주거지역 및 전용주거지역 안에서 건축하는 연면적의 합계가 200제곱미터 미만인 주택 및 근린생활시설을 제외한다 )',
      criteriaText:
        '․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {
          excludedUses: [
            '단독주택',
            '공동주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          isFallback: true,
          distanceM: '1',
        },
        {
          uses: [
            '단독주택',
            '공동주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          minFloorAreaSqm: '200',
          isFallback: true,
          distanceM: '1',
        },
        {
          uses: [
            '단독주택',
            '공동주택',
            '제1종 근린생활시설',
            '제2종 근린생활시설',
          ],
          maxFloorAreaSqm: '200',
          excludedZones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
          ],
          isFallback: true,
          distanceM: '1',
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
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에서 건축하는 건축물(공동주택은 제외한다)',
      criteriaText:
        '․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
        '나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)',
      criteriaText:
        '․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상',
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
      criteriaText: '․1.5미터 이상',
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
        '라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '․1.5미터 이상',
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
        '․아파트 : 3미터 이상\n․연립주택 : 1.5미터 이상\n․다세대주택 : 1미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '1'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 그 밖에 건축물',
      criteriaText:
        '․0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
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
    '제27조(대지 안의 공지) 법 제58조에서 “조례로 정하는 거리”의 기준은 별표 3에서 정하는 바에 따른다. <개정 2009.06.11, 개정 2013.05.14. 2020. 5. 14.>\n【별표 3】〈개정 2014.12.04, 2016.12.29, 2017.7.27., 2020.5.14.>\n대지 안의 공지기준(제27조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역 :\n1.5미터 이상(부속용도 건축물의 경우 1미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n․준공업지역 외의 지역 :\n3미터 이상(부속용도 건축물의 경우 1.5미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고는 제외한다)\n․준공업지역 :\n1.5미터 이상(부속용도 건축물의 경우 1미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n․준공업지역 외의 지역 :\n3미터 이상(부속용도 건축물의 경우 1.5미터 이상, 다만 보도와 접한 부속용도 건축물의 경우 0.5미터 이상)\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동․식물원은 제외한다) 및 종교시설\n․3미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물\n․3미터 이상\n마. 공동주택\n․아파트 : 3미터 이상\n․연립주택 : 2미터 이상\n․다세대주택 : 1미터 이상\n바. 그 밖에 건축물(일반주거지역 및 전용주거지역 안에서 건축하는 연면적의 합계가 200제곱미터 미만인 주택 및 근린생활시설을 제외한다 )\n․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n띄어야 하는 거리\n가. 전용주거지역에서 건축하는 건축물(공동주택은 제외한다)\n․1미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)\n나. 해당용도로 사용되는 바닥면적의 합계가 500제곱미터이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장은 제외한다)\n․준공업지역 : 1미터 이상\n․준공업지역 외의 지역 : 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n․1.5미터 이상\n라. 영 제2조제17호에서 정하는 다중이용건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n․1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n․아파트 : 3미터 이상\n․연립주택 : 1.5미터 이상\n․다세대주택 : 1미터 이상\n바. 그 밖에 건축물\n․0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
})
