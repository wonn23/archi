import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  excludes,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 양산시 건축조례 제30조, 제31조, 별표 6, 별표 7. 2026-12-25 법제처 원문(2026-12-17 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상남도 양산시',
  sourceTitle: '양산시 건축조례',
  sourceArticle: '제30조, 제31조, 별표 6, 별표 7',
  officialId: '2196353',
  promulgationNo: '2404',
  effectiveFrom: '2026-12-17',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2196353',
  items: [
    {
      key: '건축선 1번',
      boundary: '건축선',
      facilityText:
        '1. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상',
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
      key: '건축선 2번',
      boundary: '건축선',
      facilityText:
        '2. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상',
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
      key: '건축선 3번',
      boundary: '건축선',
      facilityText:
        '3. 해당 용도에 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원을 제외한다) 및 종교시설',
      criteriaText: '- 3미터 이상',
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
      key: '건축선 4번',
      boundary: '건축선',
      facilityText:
        '4. 다중이 이용하는 건축물(영 제5조의5제1항제4호에 따른 다중이용건축물을 말한다)',
      criteriaText: '- 3미터 이상',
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
      key: '건축선 5번',
      boundary: '건축선',
      facilityText: '5. 공동주택',
      criteriaText:
        '- 아파트 : 6미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '건축선 6번',
      boundary: '건축선',
      facilityText:
        '6. 그 밖의 건축물로서 단독주택 중 한옥, 해당 용도에 사용되는 바닥면적의 합계가 2천 제곱미터 이상인 의료시설(치과ㆍ한방ㆍ 정신ㆍ요양병원은 제외한다), 위험물저장 및 처리시설, 자동차관련시설, 자원순환 관련 시설, 묘지관련시설. 다만 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우에는 제외한다.',
      criteriaText:
        '- 1.5미터 이상(단, 단독주택 중 한옥은 처마선으로부터 1미터 이상)',
      rules: [
        {
          uses: ['단독주택'],
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['정신병원', '요양병원'],
          minFloorAreaSqm: '2000',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [
            excludes('기타', '치과병원 또는 한방병원'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1.5',
        },
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          minFloorAreaSqm: '2000',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '인접대지경계선 1번',
      boundary: '인접대지경계선',
      facilityText: '1. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)',
      criteriaText: '- 1미터 이상',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 2번',
      boundary: '인접대지경계선',
      facilityText:
        '2. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '- 준공업지역 : 1미터 이상\n- 준공업지역 외의 지역 : 1.5미터 이상',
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
      key: '인접대지경계선 3번',
      boundary: '인접대지경계선',
      facilityText:
        '3. 해당 용도에 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원을 제외한다) 및 종교시설. 다만, 상업지역에 건축하는 건축물을 제외한다.',
      criteriaText: '- 1.5미터 이상',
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
      key: '인접대지경계선 4번',
      boundary: '인접대지경계선',
      facilityText:
        '4. 다중이 이용하는 건축물 (영 제5조의5제1항제4호에 따른 다중이용건축물을 말한다) 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: '- 1.5미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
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
        {
          excludedZones: COMMERCIAL_ZONES,
          conditions: [floorsFrom(16)],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '인접대지경계선 5번',
      boundary: '인접대지경계선',
      facilityText: '5. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)',
      criteriaText:
        '- 아파트 : 6미터 이상\n- 연립주택 : 1.5미터 이상\n- 다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1.5'},
        {uses: ['다세대주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '1'},
      ],
    },
    {
      key: '인접대지경계선 6번',
      boundary: '인접대지경계선',
      facilityText:
        '6. 그 밖의 건축물로서 단독주택 중 한옥, 해당 용도에 사용되는 바닥면적의 합계가 2천 제곱미터 이상인 의료시설(치과ㆍ한방ㆍ 정신ㆍ요양병원은 제외한다), 위험물저장 및 처리시설, 자동차관련시설, 자원순환 관련 시설, 묘지관련시설. 다만 상업지역내 건축하는 건축물을 제외한다.',
      criteriaText:
        '- 1.5미터 이상(단, 단독주택 중 한옥은 처마선으로부터 1미터 이상)',
      rules: [
        {
          uses: ['단독주택'],
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
        {
          uses: ['의료시설'],
          excludedUses: ['정신병원', '요양병원'],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          conditions: [excludes('기타', '치과병원 또는 한방병원')],
          distanceM: '1.5',
        },
        {
          uses: [
            '위험물 저장 및 처리 시설',
            '자동차 관련 시설',
            '자원순환 관련 시설',
            '묘지 관련 시설',
          ],
          minFloorAreaSqm: '2000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
  ],
  sourceText:
    '제30조(건축선으로부터 건축물까지 띄어야 하는 거리)\n① 법 제58조 및 영 제80조의2에 따라 건축물을 건축하는 경우 건축선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 6과 같다. 다만, 해당 주된 건축물의 부속용도로 쓰이는 영 제2조제12호의 부속건축물은 최소 0.5미터 이상은 띄어야 한다. <개정 2013.5.14. 2016.12.2>\n② 복합용도 건축물의 띄어야 하는 거리는 각각 적용한다. 다만, 둘이상의 용도를 하나의 층에 설치할 경우에는 가장 큰 것의 거리를 적용한다. <개정 2016.12.2>\n③ 도시미관 및 건축물의 일체화를 위하여 지구단위계획이 수립된 지역 등에서 다른 법에 따라 별도의 건축선(벽면지정선, 건축한계선 등)등이 지정되어 있는 경우에는 제1항 및 제2항에도 불구하고 그 규정을 적용한다. <개정 2013.5.14.>\n제31조(인접 대지경계선으로부터 건축물까지 띄어야 하는 거리)\n① 법 제58조 및 영 제80조의2에 따라 건축물을 건축하는 경우 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 7과 같다. 다만, 해당 주된 건축물의 부속용도로 쓰이는 영 제2조제12호의 부속건축물은 이를 적용하지 아니 한다. <개정 2013.5.14.>\n② 복합 용도의 건축물은 띄어야하는 거리가 가장 큰 것의 거리를 적용한다.\n③ 도시미관 및 건축물의 일체화를 위하여 지구단위계획이 수립된 지역 등에서 다른 법에 따라 별도의 인접대지 경계선 등의 이격거리가 지정되어 있는 경우에는 제1항 및 제2항의 규정에도 불구하고 그 규정을 적용한다.[제목개정 2013.5.14]\n[별표 6]\n건축선으로부터 건축물까지 띄어야 하는 거리 (제30조제1항 관련)\n대 상 건 축 물\n건축선으로부터 건축물의 각 부분까지 띄어야 하는 거리\n1. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n2. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\n- 준공업지역 : 1.5미터 이상\n- 준공업지역 외의 지역 : 3미터 이상\n3. 해당 용도에 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원을 제외한다) 및 종교시설\n- 3미터 이상\n4. 다중이 이용하는 건축물(영 제5조의5제1항제4호에 따른 다중이용건축물을 말한다)\n- 3미터 이상\n5. 공동주택\n- 아파트 : 6미터 이상\n- 연립주택 : 2미터 이상\n- 다세대주택 : 1미터 이상\n6. 그 밖의 건축물로서 단독주택 중 한옥, 해당 용도에 사용되는 바닥면적의 합계가 2천 제곱미터 이상인 의료시설(치과ㆍ한방ㆍ 정신ㆍ요양병원은 제외한다), 위험물저장 및 처리시설, 자동차관련시설, 자원순환 관련 시설, 묘지관련시설. 다만 전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 경우에는 제외한다.\n- 1.5미터 이상(단, 단독주택 중 한옥은 처마선으로부터 1미터 이상)\n[별표 7]\n인접 대지경계선으로부터 건축물까지 띄어야 하는 거리 (제31조제1항 관련)\n대 상 건 축 물\n인접 대지경계선으로부터 건축물의\n각 부분까지 띄어야 하는 거리\n1. 전용주거지역에 건축하는 건축물\n(공동주택을 제외한다)\n- 1미터 이상\n2. 해당 용도에 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n- 준공업지역 : 1미터 이상\n- 준공업지역 외의 지역 : 1.5미터 이상\n3. 해당 용도에 사용되는 바닥면적의 합계가 1천제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동식물원을 제외한다) 및 종교시설. 다만, 상업지역에 건축하는 건축물을 제외한다.\n- 1.5미터 이상\n4. 다중이 이용하는 건축물 (영 제5조의5제1항제4호에 따른 다중이용건축물을 말한다) 다만, 상업지역에서 건축하는 건축물을 제외한다.\n- 1.5미터 이상\n5. 공동주택(상업지역에서 건축하는 공동주택을 제외한다)\n- 아파트 : 6미터 이상\n- 연립주택 : 1.5미터 이상\n- 다세대주택 : 1미터 이상\n6. 그 밖의 건축물로서 단독주택 중 한옥, 해당 용도에 사용되는 바닥면적의 합계가 2천 제곱미터 이상인 의료시설(치과ㆍ한방ㆍ 정신ㆍ요양병원은 제외한다), 위험물저장 및 처리시설, 자동차관련시설, 자원순환 관련 시설, 묘지관련시설. 다만 상업지역내 건축하는 건축물을 제외한다.\n- 1.5미터 이상(단, 단독주택 중 한옥은 처마선으로부터 1미터 이상)',
})
