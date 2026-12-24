import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  excludes,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 오산시 건축 조례 제32조, 별표 3. 2026-12-25 법제처 원문(2026-11-19 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경기도 오산시',
  sourceTitle: '오산시 건축 조례',
  sourceArticle: '제32조, 별표 3',
  officialId: '2189109',
  promulgationNo: '2398',
  effectiveFrom: '2026-11-19',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2189109',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ3미터 이상',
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
        '라. 공동주택 단, 주택법 제15조에 따른 사업승인대상 공동주택은 6미터로 하고, 부대ㆍ복리시설인 건축물은 2미터 이상으로 한다.',
      criteriaText:
        'ㆍ아파트 : 30세대 이상 5미터\n(30세대 미만 3미터)\n다만, 오피스텔, 생활숙박시설과 복합하여 건축하는 경우 합산한 세대(실,호)로 산정\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1.5미터 이상(단, 20미터 이상 도로는 2미터 이상)',
      rules: [
        {
          uses: ['공동주택'],
          conditions: [applies('기타', '주택법 사업계획승인 대상')],
          distanceM: '6',
          notes: ['부대시설과 복리시설은 2m 이상 띄웁니다.'],
        },
        {
          uses: ['아파트'],
          conditions: [
            excludes('기타', '주택법 사업계획승인 대상'),
            applies('기타', '30세대 이상'),
          ],
          distanceM: '5',
        },
        {
          uses: ['아파트'],
          conditions: [
            excludes('기타', '주택법 사업계획승인 대상'),
            excludes('기타', '30세대 이상'),
          ],
          distanceM: '3',
        },
        {
          uses: ['연립주택'],
          conditions: [excludes('기타', '주택법 사업계획승인 대상')],
          distanceM: '3',
        },
        {
          uses: ['다세대주택'],
          conditions: [excludes('기타', '주택법 사업계획승인 대상')],
          distanceM: '1.5',
        },
        {
          uses: ['다세대주택'],
          conditions: [
            excludes('기타', '주택법 사업계획승인 대상'),
            applies('도로접면', '너비 20m 이상 도로'),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 문화집회시설(전시장 및 동ㆍ식물원 제외), 종교시설, 판매시설, 운수시설, 의료시설, 숙박시설',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: [
            '문화 및 집회시설',
            '종교시설',
            '판매시설',
            '운수시설',
            '의료시설',
            '숙박시설',
          ],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '3000',
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 위에서 정하지 않는 모든 건축물',
      criteriaText:
        'ㆍ20미터 이상 도로 2미터 이상\nㆍ10미터 이상 도로 1미터 이상',
      rules: [
        {
          conditions: [applies('도로접면', '너비 20m 이상 도로')],
          isFallback: true,
          distanceM: '2',
        },
        {
          conditions: [applies('도로접면', '너비 10m 이상 도로')],
          isFallback: true,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)',
      criteriaText: 'ㆍ1미터 이상',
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
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ준공업지역 : 1미터 이상\nㆍ준공업지역 외의 지역 : 1.5미터 이상',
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
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {
          uses: ['판매시설', '숙박시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['일반숙박시설', '전시장', '동식물원'],
          minFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다). 단, 주택법 제15조에 따른 사업승인대상 공동주택은 6미터로 하고, 부대ㆍ복리시설인 건축물은 2미터 이상으로 한다.',
      criteriaText:
        'ㆍ아파트 : 30세대 이상 5미터\n30세대 미만 3미터\n다만, 오피스텔, 생활숙박시설과 복합하여 건축하는 경우 합산한 세대(실, 호)로 산정\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['공동주택'],
          conditions: [applies('기타', '주택법 사업계획승인 대상')],
          distanceM: '6',
          notes: ['부대시설과 복리시설은 2m 이상 띄웁니다.'],
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [
            excludes('기타', '주택법 사업계획승인 대상'),
            applies('기타', '30세대 이상'),
          ],
          distanceM: '5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['아파트'],
          conditions: [
            excludes('기타', '주택법 사업계획승인 대상'),
            excludes('기타', '30세대 이상'),
          ],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['연립주택'],
          conditions: [excludes('기타', '주택법 사업계획승인 대상')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          conditions: [excludes('기타', '주택법 사업계획승인 대상')],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 위험물저장및처리시설(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 2만제곱미터 이상이거나 10층 이상인 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '20000',
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '20000',
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '20000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        },
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          conditions: [floorsFrom(10)],
          distanceM: '3',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          conditions: [floorsFrom(10)],
          distanceM: '3',
        },
        {
          uses: ['운수시설'],
          conditions: [applies('기타', '여객용 시설'), floorsFrom(10)],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 1만제곱미터 이상 2만제곱미터 미만의 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText: 'ㆍ2미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '10000',
          maxFloorAreaSqm: '20000',
          distanceM: '2',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '10000',
          maxFloorAreaSqm: '20000',
          distanceM: '2',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '10000',
          maxFloorAreaSqm: '20000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText:
        '아. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 3천제곱미터 이상 1만제곱미터 미만의 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText: 'ㆍ1.5미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '3000',
          maxFloorAreaSqm: '10000',
          distanceM: '1.5',
        },
        {
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '3000',
          maxFloorAreaSqm: '10000',
          distanceM: '1.5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '3000',
          maxFloorAreaSqm: '10000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호자목',
      boundary: '인접대지경계선',
      facilityText:
        '자. 위에서 정하지 않는 모든 건축물\nㆍ연면적 합계가 1천제곱미터 이상\nㆍ연면적 합계가 1천제곱미터 미만',
      criteriaText:
        'ㆍ1미터 이상\nㆍ0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
      rules: [
        {minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'},
        {maxFloorAreaSqm: '1000', isFallback: true, distanceM: '0.5'},
        {
          maxFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          maxFloorAreaSqm: '1000',
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제32조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축물을 건축하거나 용도변경을 하는 경우에 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3에서 정하는 바에 따른다. 다만, 다른 법령 등에 따라 건축지정선이나 건축한계선 등 이 지정된 경우에는 그 기준이 정하는 바에 따른다.〈개정 2016. 4. 18, 2021. 7. 9〉\n[별표 3]〈개정 2023. 12. 22〉\n대지 안의 공지기준(제32조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 창고를 제외한다)\nㆍ준공업지역 : 1.5미터 이상\nㆍ준공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 공동주택 단, 주택법 제15조에 따른 사업승인대상 공동주택은 6미터로 하고, 부대ㆍ복리시설인 건축물은 2미터 이상으로 한다.\nㆍ아파트 : 30세대 이상 5미터\n(30세대 미만 3미터)\n다만, 오피스텔, 생활숙박시설과 복합하여 건축하는 경우 합산한 세대(실,호)로 산정\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1.5미터 이상(단, 20미터 이상 도로는 2미터 이상)\n마. 다중이 이용하는 건축물로서 해당용도에 사용되는 바닥면적의 합계가 3,000제곱미터 이상인 문화집회시설(전시장 및 동ㆍ식물원 제외), 종교시설, 판매시설, 운수시설, 의료시설, 숙박시설\nㆍ3미터 이상\n바. 위에서 정하지 않는 모든 건축물\nㆍ20미터 이상 도로 2미터 이상\nㆍ10미터 이상 도로 1미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물(공동주택을 제외한다)\nㆍ1미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ준공업지역 : 1미터 이상\nㆍ준공업지역 외의 지역 : 1.5미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설. 다만, 상업지역에서 건축하는 건축물을 제외한다.\nㆍ2미터 이상\n라. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다). 단, 주택법 제15조에 따른 사업승인대상 공동주택은 6미터로 하고, 부대ㆍ복리시설인 건축물은 2미터 이상으로 한다.\nㆍ아파트 : 30세대 이상 5미터\n30세대 미만 3미터\n다만, 오피스텔, 생활숙박시설과 복합하여 건축하는 경우 합산한 세대(실, 호)로 산정\nㆍ연립주택 : 3미터 이상\nㆍ다세대주택 : 1.5미터 이상\n마. 위험물저장및처리시설(전용공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률」에 따른 산업단지에서 건축하는 공장을 제외한다)\nㆍ2미터 이상\n바. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 2만제곱미터 이상이거나 10층 이상인 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ3미터 이상\n사. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 1만제곱미터 이상 2만제곱미터 미만의 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ2미터 이상\n아. 영 제2조제17호 가목에서 정하는 다중이용 건축물의 용도로써 연면적합계가 3천제곱미터 이상 1만제곱미터 미만의 건축물(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ1.5미터 이상\n자. 위에서 정하지 않는 모든 건축물\nㆍ연면적 합계가 1천제곱미터 이상\nㆍ연면적 합계가 1천제곱미터 미만\nㆍ1미터 이상\nㆍ0.5미터 이상(한옥의 경우에는 처마선 0.5미터 이상, 외벽선 1미터 이상)',
})
