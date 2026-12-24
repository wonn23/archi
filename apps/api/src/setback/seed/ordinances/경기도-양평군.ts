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
} from '@/setback/utils/zone-groups'

/** 양평군 건축 조례 제23조. 2026-12-25 법제처 원문(2025-11-17 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 양평군',
  sourceTitle: '양평군 건축 조례',
  sourceArticle: '제23조',
  officialId: '2087063',
  promulgationNo: '3208',
  effectiveFrom: '2025-11-17',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2087063',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장·창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '· 준공업지역: 1.5미터 이상\n· 준공업지역 외의 지역: 3미터 이상',
      rules: [
        ...byIndustrialZone(
          {
            uses: ['공장', '창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: ['전용공업지역', '일반공업지역'],
            notes: [
              '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설',
      criteriaText: '· 3미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText: '다. 공동주택',
      criteriaText:
        '· 아파트 3미터 이상\n· 연립 2미터 이상\n· 다세대 1미터 이상',
      rules: [
        {
          uses: ['아파트'],
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
        {
          uses: ['연립주택'],
          distanceM: '2',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
        {
          uses: ['다세대주택'],
          distanceM: '1',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
      ],
    },
    {
      key: '제1호라목',
      boundary: '건축선',
      facilityText: '라. 영 제2조의17호에서 정하는 다중이용건축물',
      criteriaText: '· 3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
        {
          conditions: [floorsFrom(16)],
          distanceM: '3',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 위에서 정하지 않은 모든 건축물',
      criteriaText:
        '· 1미터 이상(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터 이하)',
      rules: [
        {
          isFallback: true,
          distanceM: '1',
          notes: [
            '3면 이상의 도로에 접하면 주된 출입구가 있는 도로와 그 밖의 도로 중 가장 넓은 도로의 건축선에만 적용합니다.',
          ],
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
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText:
        '· 1미터 이상\n(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터이하)',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
        {
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '· 준공업지역 : 1미터 이상\n· 준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설.',
      criteriaText: '· 1.5미터 이상',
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
        '라. 영 제2조의17호에서 정하는 다중이 이용하는 건축물(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비 설치한 건축물은 제외한다)',
      criteriaText: '· 1.5미터 이상',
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
        '마. 공동주택(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText:
        '· 아파트 : 6미터 이상(개구부가 없는 경우 4미터 이상)\n· 연립주택 : 3미터 이상(개구부가 없는 경우 2미터 이상)\n· 다세대주택 : 2미터 이상(개구부가 없는 경우 1미터 이상)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [excludes('기타', '개구부가 없는 경우')],
          distanceM: '6',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [applies('기타', '개구부가 없는 경우')],
          distanceM: '4',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택'],
          conditions: [excludes('기타', '개구부가 없는 경우')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택'],
          conditions: [applies('기타', '개구부가 없는 경우')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [excludes('기타', '개구부가 없는 경우')],
          distanceM: '2',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [applies('기타', '개구부가 없는 경우')],
          distanceM: '1',
        }),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText: '바. 위에서 정하지 않은 모든 건축물',
      criteriaText:
        '· 0.5미터 이상(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터 이하)',
      rules: [
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제23조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 다음 각 호에서 정하는 거리 이상을 띄어서 건축하여야 한다.(개정 2008. 6. 19.)\n1. 건축선(다만, 도로에 3면 이상 접한 경우에는 당해 도로 중 주된 출입구가 있는 도로와 그 외의 도로 중 가장 넓은 도로에 면한 건축선으로 한다)으로부터 건축물까지 띄어야 하는 거리(개정 2015. 6. 19, 2017. 9. 4.)\n[그림으로 실린 표를 옮겨 적음]\n대상건축물\n건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장·창고(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n· 준공업지역: 1.5미터 이상\n· 준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n· 3미터 이상\n다. 공동주택\n· 아파트 3미터 이상\n· 연립 2미터 이상\n· 다세대 1미터 이상\n라. 영 제2조의17호에서 정하는 다중이용건축물\n· 3미터 이상\n마. 위에서 정하지 않은 모든 건축물\n· 1미터 이상(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터 이하)\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리(개정 2015. 6. 19, 2017. 9. 4.)\n[그림으로 실린 표를 옮겨 적음]\n대상 건축물\n건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\n· 1미터 이상\n(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터이하)\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\n· 준공업지역 : 1미터 이상\n· 준공업지역 외의 지역 : 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원을 제외한다) 및 종교시설.\n· 1.5미터 이상\n라. 영 제2조의17호에서 정하는 다중이 이용하는 건축물(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비 설치한 건축물은 제외한다)\n· 1.5미터 이상\n마. 공동주택(상업지역에서 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n· 아파트 : 6미터 이상(개구부가 없는 경우 4미터 이상)\n· 연립주택 : 3미터 이상(개구부가 없는 경우 2미터 이상)\n· 다세대주택 : 2미터 이상(개구부가 없는 경우 1미터 이상)\n바. 위에서 정하지 않은 모든 건축물\n· 0.5미터 이상(한옥의 경우에는 처마선 2미터 이하, 외벽선 1미터 이상 2미터 이하)',
})
