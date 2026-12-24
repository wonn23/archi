import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  floorsFrom,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 동해시 건축 조례 제35조, 별표 4. 2026-12-25 법제처 원문(2026-05-12 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '강원특별자치도 동해시',
  sourceTitle: '동해시 건축 조례',
  sourceArticle: '제35조, 별표 4',
  officialId: '2129057',
  promulgationNo: '2506',
  effectiveFrom: '2026-05-12',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2129057',
  items: [
    {
      key: '제1호가목',
      boundary: '건축선',
      facilityText:
        '가. 공장\n(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 경우는 제외한다)\n500제곱미터 이상',
      criteriaText:
        '∙ 준공업지역: 1.5미터 이상\n∙ 준공업지역 외의 지역:\n3미터 이상',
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
        '나. 창고\n(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 경우는 제외한다)\n500제곱미터 이상',
      criteriaText:
        '∙ 준공업지역: 1.5미터 이상\n∙ 준공업지역 외의 지역:\n3미터 이상',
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
        '다. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n1,000제곱미터이상',
      criteriaText: '∙ 3미터 이상',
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
        '라. 판매시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설, 여객용시설, 의료시설중 종합병원, 숙박시설중 관광숙박시설 및 16층 이상인 건축물\n5,000제곱미터이상',
      criteriaText: '∙ 5미터 이상',
      rules: [
        {
          uses: [
            '판매시설',
            '문화 및 집회시설',
            '종교시설',
            '종합병원',
            '관광숙박시설',
          ],
          excludedUses: ['전시장', '동식물원'],
          minFloorAreaSqm: '5000',
          distanceM: '5',
        },
        {
          uses: ['운수시설'],
          minFloorAreaSqm: '5000',
          conditions: [applies('기타', '여객용 시설')],
          distanceM: '5',
        },
        {conditions: [floorsFrom(16)], distanceM: '5'},
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '∙ 아파트: 6미터\n∙ 연립주택: 3미터 이상\n∙ 다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '6'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText: '바. 업무시설\n1,000제곱미터이상',
      criteriaText: '∙ 3미터 이상',
      rules: [{uses: ['업무시설'], minFloorAreaSqm: '1000', distanceM: '3'}],
    },
    {
      key: '제1호사목',
      boundary: '건축선',
      facilityText:
        '사. 업무시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설\n1,000제곱미터미만',
      criteriaText: '∙ 1미터 이상',
      rules: [
        {
          uses: ['업무시설', '문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          maxFloorAreaSqm: '1000',
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호아목',
      boundary: '건축선',
      facilityText:
        '아. 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n500제곱미터 미만',
      criteriaText: '∙ 1미터 이상',
      rules: [
        {
          uses: ['공장'],
          maxFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1',
        },
      ],
    },
    {
      key: '제1호자목',
      boundary: '건축선',
      facilityText: '자. 위험물 저장 및 처리시설',
      criteriaText: '∙ 1.5미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '1.5'}],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)',
      criteriaText: '∙ 1미터 이상',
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
        '나. 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n500제곱미터이상',
      criteriaText:
        '∙ 준공업지역: 1미터 이상\n∙ 준공업지역 외의 지역:\n1.5미터 이상',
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
        '다. 상업지역이 아닌 지역에 건축하는 건축물로서 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n1,000제곱미터이상',
      criteriaText: '∙ 1.5미터 이상',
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
        '라. 판매시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설, 여객용시설, 의료시설중 종합병원, 숙박시설중 관광숙박시설 및 16층 이상인 건축물 (상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '∙ 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['판매시설', '종교시설', '종합병원', '관광숙박시설'],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['문화 및 집회시설'],
          excludedUses: ['전시장', '동식물원'],
          distanceM: '1.5',
        }),
        ...exceptSprinkledInCommercial({
          uses: ['운수시설'],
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
        '∙ 아파트: 6미터\n∙ 연립주택: 3미터 이상\n∙ 다세대주택: 2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '6'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 업무시설 중 일반 업무시설(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)',
      criteriaText: '∙ 1.5미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['일반업무시설'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '제2호사목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 상업지역이 아닌 지역에 건축하는 건축물로서 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n1,000제곱미터미만',
      criteriaText: '∙ 1미터 이상',
      rules: [
        {
          uses: ['문화 및 집회시설', '종교시설'],
          excludedUses: ['전시장', '동식물원'],
          maxFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '제2호아목',
      boundary: '인접대지경계선',
      facilityText: '아. 위험물 저장 및 처리시설',
      criteriaText: '∙ 1.5미터 이상',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '1.5'}],
    },
    {
      key: '제2호자목',
      boundary: '인접대지경계선',
      facilityText:
        '자. 그 밖의 모든 건축물(「건축법」 제59조에 따라 맞벽 건축 적용 건축물은 제외한다)',
      criteriaText:
        '∙ 0.5미터 이상(한옥의 경우에는 처마선 0.5m이상,외벽선 1.5m이상)',
      rules: [
        {isFallback: true, distanceM: '0.5'},
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1.5',
          measuredFrom: '외벽선',
        },
      ],
    },
  ],
  sourceText:
    '제35조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접 대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4과 같다.\n[별표 4]〈개정 2020. 7. 24.〉\n대지 안의 공지 기준(제35조 관련)\n1. 건축선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n해당 용도로 쓰는 바닥면적의 합계\n띄어야 하는 거리\n가. 공장\n(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 경우는 제외한다)\n500제곱미터 이상\n∙ 준공업지역: 1.5미터 이상\n∙ 준공업지역 외의 지역:\n3미터 이상\n나. 창고\n(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 경우는 제외한다)\n500제곱미터 이상\n∙ 준공업지역: 1.5미터 이상\n∙ 준공업지역 외의 지역:\n3미터 이상\n다. 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n1,000제곱미터이상\n∙ 3미터 이상\n라. 판매시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설, 여객용시설, 의료시설중 종합병원, 숙박시설중 관광숙박시설 및 16층 이상인 건축물\n5,000제곱미터이상\n∙ 5미터 이상\n마. 공동주택\n∙ 아파트: 6미터\n∙ 연립주택: 3미터 이상\n∙ 다세대주택: 2미터 이상\n바. 업무시설\n1,000제곱미터이상\n∙ 3미터 이상\n사. 업무시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설\n1,000제곱미터미만\n∙ 1미터 이상\n아. 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n500제곱미터 미만\n자. 위험물 저장 및 처리시설\n∙ 1.5미터 이상\n2. 인접 대지경계선으로부터 건축물까지 띄어야 하는 거리\n대상 건축물\n해당 용도로 쓰는 바닥면적의 합계\n띄어야 하는 거리\n가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)\n∙ 1미터 이상\n나. 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n500제곱미터이상\n∙ 준공업지역: 1미터 이상\n∙ 준공업지역 외의 지역:\n1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n1,000제곱미터이상\n∙ 1.5미터 이상\n라. 판매시설, 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다), 종교시설, 여객용시설, 의료시설중 종합병원, 숙박시설중 관광숙박시설 및 16층 이상인 건축물 (상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n∙ 1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n∙ 아파트: 6미터\n∙ 연립주택: 3미터 이상\n∙ 다세대주택: 2미터 이상\n바. 업무시설 중 일반 업무시설(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외한다)\n∙ 1.5미터 이상\n사. 상업지역이 아닌 지역에 건축하는 건축물로서 문화 및 집회시설(전시장 및 동ㆍ식물원은 제외한다) 및 종교시설\n1,000제곱미터미만\n∙ 1미터 이상\n아. 위험물 저장 및 처리시설\n∙ 1.5미터 이상\n자. 그 밖의 모든 건축물(「건축법」 제59조에 따라 맞벽 건축 적용 건축물은 제외한다)\n∙ 0.5미터 이상(한옥의 경우에는 처마선 0.5m이상,외벽선 1.5m이상)\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 이 조례로 정하는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 따른 건축물의 부속용도에 해당하는 건축물은 연면적에 50제곱미터 미만의 화장실, 경비실로 한정하고 건축선으로부터 1미터 이상 이격한다.',
})
