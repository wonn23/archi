import {
  applies,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {COMMERCIAL_ZONES} from '@/setback/utils/zone-groups'

/** 울릉군 건축 조례 제36조, 별표 3. 2026-12-25 법제처 원문(2022-12-30 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '경상북도 울릉군',
  sourceTitle: '울릉군 건축 조례',
  sourceArticle: '제36조, 별표 3',
  officialId: '1770513',
  promulgationNo: '2087',
  effectiveFrom: '2022-12-30',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1770513',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(일반공업지역에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ일반공업지역 : 1.5미터 이상\nㆍ일반공업지역 외의 지역 : 3미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
          notes: [
            '별표 원문은 일반공업지역만 제외하지만, 사용자 확인에 따라 전용공업지역과 산업단지의 공장도 제외합니다.',
          ],
        },
      ],
    },
    {
      key: '제1호나목',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고시설(일반공업지역에서 건축하는 창고를 제외한다)',
      criteriaText:
        'ㆍ일반공업지역 : 1.5미터 이상\nㆍ일반공업지역 외의 지역 : 3미터 이상',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
          notes: [
            '별표 원문은 일반공업지역만 제외하지만, 사용자 확인에 따라 전용공업지역과 산업단지의 창고도 제외합니다.',
          ],
        },
      ],
    },
    {
      key: '제1호다목',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회 시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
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
        '라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용건축물',
      criteriaText: 'ㆍ3미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['종교시설', '판매시설', '종합병원', '관광숙박시설'],
          minFloorAreaSqm: '5000',
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '3',
        }),
        ...exceptSprinkledInCommercial({
          conditions: [floorsFrom(16)],
          distanceM: '3',
        }),
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        'ㆍ아파트 : 2미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '2'},
        {uses: ['연립주택'], distanceM: '2'},
        {uses: ['다세대주택'], distanceM: '1'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 제2종근린생활시설중 종교집회장과 의료시설중 장례식장 및 교육연구시설중 학원, 노유자시설에 해당하는 건축물',
      criteriaText: 'ㆍ1미터 이상',
      rules: [
        {
          uses: ['종교집회장', '학원'],
          excludedUses: ['종교시설', '제2종 근린생활시설'],
          distanceM: '1',
        },
        {uses: ['장례식장', '노유자시설'], distanceM: '1'},
      ],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText: '사. 그 밖에 가 내지 바항에 해당하지 않는 건축물',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText:
        '가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(일반공업지역에서 건축하는 공장을 제외한다)',
      criteriaText:
        'ㆍ일반공업지역 : 0.5미터 이상\nㆍ일반공업지역 외의 지역 :\n1.5미터 이상',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
          notes: [
            '별표 원문은 일반공업지역만 제외하지만, 사용자 확인에 따라 전용공업지역과 산업단지의 공장도 제외합니다.',
          ],
        },
      ],
    },
    {
      key: '제2호나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설',
      criteriaText: 'ㆍ1.5미터 이상',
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
      key: '제2호다목',
      boundary: '인접대지경계선',
      facilityText:
        '다. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용건축물',
      criteriaText: 'ㆍ1.5미터 이상',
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
      key: '제2호라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        'ㆍ아파트 : 2미터 이상\nㆍ연립주택 : 1.5미터 이상\nㆍ다세대주택 : 0.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '2'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '1.5'}),
        ...exceptSprinkledInCommercial({
          uses: ['다세대주택'],
          distanceM: '0.5',
        }),
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText: '마. 그 밖에 가부터 라까지에 해당하지 않는 건축물',
      criteriaText: 'ㆍ0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제36조(대지안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선(법 제46조에 따른 건축선을 말한다) 및 인접대지경계선(대지와 대지사이에 공원ㆍ철도ㆍ하천ㆍ광장ㆍ공공 공지ㆍ녹지, 그 밖에 건축이 허용되지 아니하는 공지가 있는 경우에는 그 반대편의 경계선을 말한다)으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 3과 같다.\n[별표 3]\n대지안의 공지기준(제36조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지 띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(일반공업지역에서 건축하는 공장을 제외한다)\nㆍ일반공업지역 : 1.5미터 이상\nㆍ일반공업지역 외의 지역 : 3미터 이상\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고시설(일반공업지역에서 건축하는 창고를 제외한다)\nㆍ일반공업지역 : 1.5미터 이상\nㆍ일반공업지역 외의 지역 : 3미터 이상\n다. 해당 용도로 사용되는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반 숙박시설은 제외한다), 문화 및 집회 시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ3미터 이상\n라. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용건축물\nㆍ3미터 이상\n마. 공동주택\nㆍ아파트 : 2미터 이상\nㆍ연립주택 : 2미터 이상\nㆍ다세대주택 : 1미터 이상\n바. 제2종근린생활시설중 종교집회장과 의료시설중 장례식장 및 교육연구시설중 학원, 노유자시설에 해당하는 건축물\nㆍ1미터 이상\n사. 그 밖에 가 내지 바항에 해당하지 않는 건축물\nㆍ0.5미터 이상\n2. 인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n건축물의 각 부분까지 띄어야 하는 거리\n가. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(일반공업지역에서 건축하는 공장을 제외한다)\nㆍ일반공업지역 : 0.5미터 이상\nㆍ일반공업지역 외의 지역 :\n1.5미터 이상\n나. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원을 제외한다) 및 종교시설\nㆍ1.5미터 이상\n다. 다중이 이용하는 건축물(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)로서 건축법시행령 제2조제17호에 해당하는 용도의 다중이용건축물\nㆍ1.5미터 이상\n라. 공동주택(상업지역에서 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\nㆍ아파트 : 2미터 이상\nㆍ연립주택 : 1.5미터 이상\nㆍ다세대주택 : 0.5미터 이상\n마. 그 밖에 가부터 라까지에 해당하지 않는 건축물\nㆍ0.5미터 이상\n비고\n1) 건축물의 각 부분(노대, 계단, 처마끝을 포함한다)까지 띄어야 하는 거리란 건축물의 각 부분에서 건축선 및 인접대지경계선까지의 직각방향의 수평거리를 의미한다.\n2) 영 별표2 비고 3)에 따른 건축조례로 정하는 바란 제1호에 따른 건축물의 부속용도에 해당하는 건축물에 대해서는 주된 용도에 적용되는 대지의 공지 기준의 2분의 1로 완화하여 적용한다. 다만, 최소 0.5미터 이상은 띄어야 한다.',
})
