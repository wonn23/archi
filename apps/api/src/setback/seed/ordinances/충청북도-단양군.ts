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
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 단양군 건축 조례 제33조, 별표 4. 2026-12-25 법제처 원문(2025-07-11 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청북도 단양군',
  sourceTitle: '단양군 건축 조례',
  sourceArticle: '제33조, 별표 4',
  officialId: '2005845',
  promulgationNo: '2895',
  effectiveFrom: '2025-07-11',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2005845',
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
        '라. 다중이 이용하는 건축물로서 해당용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 노유자시설, 운동시설, 업무시설, 자동차관련시설(주차장은 제외한다), 관광휴게시설',
      criteriaText: '·3미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '노유자시설',
            '운동시설',
            '업무시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '3',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제1호마목',
      boundary: '건축선',
      facilityText: '마. 공동주택',
      criteriaText:
        '·아파트: 4미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상',
      rules: [
        {uses: ['아파트'], distanceM: '4'},
        {uses: ['연립주택'], distanceM: '3'},
        {uses: ['다세대주택'], distanceM: '2'},
      ],
    },
    {
      key: '제1호바목',
      boundary: '건축선',
      facilityText:
        '바. 그 밖의 건축물로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물',
      criteriaText: '·1미터 이상',
      rules: [{minFloorAreaSqm: '1000', isFallback: true, distanceM: '1'}],
    },
    {
      key: '제1호사목 1번째',
      boundary: '건축선',
      facilityText: '사. 그 밖의 시설\n·한옥',
      criteriaText: '·처마선 1미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '1',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제1호사목 2번째',
      boundary: '건축선',
      facilityText: '사. 그 밖의 시설\n·위험물저장 처리시설',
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
      key: '제1호사목 3번째',
      boundary: '건축선',
      facilityText:
        '사. 그 밖의 시설\n·동물 및 식물관련시설\n·자원순환 관련시설',
      criteriaText: '·2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설', '자원순환 관련 시설'],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)',
      criteriaText: '·1미터 이상',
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
        '나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)',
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
        '라. 다중이 이용하는 건축물로서 해당용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 노유자시설, 운동시설, 업무시설, 자동차관련시설(주차장은 제외한다), 관광휴게시설',
      criteriaText: '·1.5미터 이상',
      rules: [
        {
          uses: [
            '운수시설',
            '의료시설',
            '노유자시설',
            '운동시설',
            '업무시설',
            '관광 휴게시설',
          ],
          minFloorAreaSqm: '1000',
          distanceM: '1.5',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장')],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '제2호마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)',
      criteriaText:
        '·아파트: 5미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '5'}),
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '제2호바목',
      boundary: '인접대지경계선',
      facilityText:
        '바. 그 밖의 건축물로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물(자동차관련시설 중 주차장은 제외한다)',
      criteriaText: '·2미터 이상',
      rules: [
        {
          excludedUses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          isFallback: true,
          distanceM: '2',
        },
        {
          uses: ['자동차 관련 시설'],
          minFloorAreaSqm: '1000',
          conditions: [excludes('기타', '주차장')],
          isFallback: true,
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호사목 1번째',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖의 시설\n·한옥',
      criteriaText: '·처마선 0.5미터 이상',
      rules: [
        {
          conditions: [applies('별도대상', '한옥')],
          distanceM: '0.5',
          measuredFrom: '처마선',
        },
      ],
    },
    {
      key: '제2호사목 2번째',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖의 시설\n·다중주택, 다가구주택',
      criteriaText: '·1.5미터 이상',
      rules: [{uses: ['다중주택', '다가구주택'], distanceM: '1.5'}],
    },
    {
      key: '제2호사목 3번째',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖의 시설\n·위험물저장 처리시설',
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
      key: '제2호사목 4번째',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖의 시설\n·동물 및 식물관련시설\n·자원순환 관련시설',
      criteriaText: '·2미터 이상',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설', '자원순환 관련 시설'],
          distanceM: '2',
        },
      ],
    },
    {
      key: '제2호사목 5번째',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖의 시설\n·그 밖에 모든 건축물',
      criteriaText: '·0.5미터 이상',
      rules: [{isFallback: true, distanceM: '0.5'}],
    },
  ],
  sourceText:
    '제33조(대지 안의 공지) 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리의 기준은 별표 4와 같다.\n〔별표 4〕〈개정 2023ㆍ12ㆍ29〉\n대지의 공지 기준(제33조 관련)\n1. 건축선에서 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 창고는 제외한다)\n·준공업지역: 1.5미터 이상\n·준공업지역 외의 지역: 3미터 이상\n다. 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·3미터 이상\n라. 다중이 이용하는 건축물로서 해당용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 노유자시설, 운동시설, 업무시설, 자동차관련시설(주차장은 제외한다), 관광휴게시설\n·3미터 이상\n마. 공동주택\n·아파트: 4미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상\n바. 그 밖의 건축물로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물\n·1미터 이상\n사. 그 밖의 시설\n·한옥\n·처마선 1미터 이상\n·위험물저장 처리시설\n·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상\n·동물 및 식물관련시설\n·자원순환 관련시설\n·2미터 이상\n2. 인접 대지경계선에서 건축물까지 띄어야 하는 거리\n대상 건축물\n건축조례에서 정하는 건축기준\n가. 전용주거지역에 건축하는 건축물\n(공동주택은 제외한다)\n·1미터 이상\n나. 해당 용도로 쓰는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역, 일반공업지역 또는 「산업입지 및 개발에 관한 법률」에 따른 산업단지에 건축하는 공장은 제외한다)\n·준공업지역: 1미터 이상\n·준공업지역 외의 지역: 1.5미터 이상\n다. 상업지역이 아닌 지역에 건축하는 건축물로서 해당 용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설(전시장 및 동·식물원은 제외한다) 및 종교시설\n·1.5미터 이상\n라. 다중이 이용하는 건축물로서 해당용도로 쓰는 바닥면적의 합계가 1,000제곱미터 이상인 운수시설, 의료시설, 노유자시설, 운동시설, 업무시설, 자동차관련시설(주차장은 제외한다), 관광휴게시설\n·1.5미터 이상\n마. 공동주택(상업지역에 건축하는 공동주택으로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 공동주택은 제외한다)\n·아파트: 5미터 이상\n·연립주택: 3미터 이상\n·다세대주택: 2미터 이상\n바. 그 밖의 건축물로서 바닥면적의 합계가 1,000제곱미터 이상인 건축물(자동차관련시설 중 주차장은 제외한다)\n·2미터 이상\n사. 그 밖의 시설\n·한옥\n·처마선 0.5미터 이상\n·다중주택, 다가구주택\n·1.5미터 이상\n·위험물저장 처리시설\n·주거지역: 4미터 이상\n·그 밖의 지역: 2미터 이상\n·동물 및 식물관련시설\n·자원순환 관련시설\n·2미터 이상\n·그 밖에 모든 건축물\n·0.5미터 이상\n비고\n1) 제1호가목 및 제2호나목에 해당하는 건축물 중 법 제11조에 따른 허가를 받거나 법 제14조에 따른 신고를 하고 2009년 7월 1일부터 2015년 6월 30일까지 및 2016년 7월 1일부터 2019년 6월 30일까지 법 제21조에 따른 착공신고를 하는 건축물에 대해서는 건축기준을 2분의 1로 완화하여 적용한다.\n2) 제1호에 따른 건축물의 부속용도에 해당하는 건축물의 대지의 공지 기준은 0.5미터 이상으로 한다.',
})
