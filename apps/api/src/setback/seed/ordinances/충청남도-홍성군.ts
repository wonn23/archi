import {
  applies,
  byIndustrialZone,
  defineSetbackRules,
  exceptSprinkledInCommercial,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 홍성군 건축 조례 제42조, 별표 3. 2026-12-25 법제처 원문(2026-12-15 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 홍성군',
  sourceTitle: '홍성군 건축 조례',
  sourceArticle: '제42조, 별표 3',
  officialId: '2194921',
  promulgationNo: '3271',
  effectiveFrom: '2026-12-15',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2194921',
  items: [
    {
      key: '인접대지경계선 가목',
      boundary: '인접대지경계선',
      facilityText: '가. 전용주거지역(공동주택을 제외한다)',
      criteriaText: '1.5미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '건축선 나목',
      boundary: '건축선',
      facilityText:
        '나. 그 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: [
              '전용공업지역',
              '일반공업지역',
              ...EXCLUSIVE_RESIDENTIAL_ZONES,
              ...GENERAL_RESIDENTIAL_ZONES,
              '준주거지역',
            ],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '인접대지경계선 나목',
      boundary: '인접대지경계선',
      facilityText:
        '나. 그 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)',
      criteriaText:
        '･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
        ...byIndustrialZone(
          {
            uses: ['공장'],
            minFloorAreaSqm: '500',
            excludedZones: [
              '전용공업지역',
              '일반공업지역',
              ...EXCLUSIVE_RESIDENTIAL_ZONES,
              ...GENERAL_RESIDENTIAL_ZONES,
              '준주거지역',
            ],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '건축선 다목',
      boundary: '건축선',
      facilityText:
        '다. 그 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)',
      criteriaText:
        '･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: [
            ...EXCLUSIVE_RESIDENTIAL_ZONES,
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
          ],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '6',
        },
        ...byIndustrialZone(
          {
            uses: ['창고시설'],
            minFloorAreaSqm: '500',
            excludedZones: [
              '전용공업지역',
              '일반공업지역',
              ...EXCLUSIVE_RESIDENTIAL_ZONES,
              ...GENERAL_RESIDENTIAL_ZONES,
              '준주거지역',
            ],
          },
          '1.5',
          '3',
        ),
      ],
    },
    {
      key: '건축선 라목',
      boundary: '건축선',
      facilityText:
        '라. 그 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원을 제외한다), 종교시설, 판매시설, 숙박시설(일반숙박시설은 제외한다)',
      criteriaText: '･3미터',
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
      key: '인접대지경계선 라목',
      boundary: '인접대지경계선',
      facilityText:
        '라. 그 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원을 제외한다), 종교시설, 판매시설, 숙박시설(일반숙박시설은 제외한다)',
      criteriaText: '･1.5미터(상업지역 제외)',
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
      key: '건축선 마목',
      boundary: '건축선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 문화 및 집회시설(전시장 및 동·식물원에 한한다), 운수시설, 의료시설(종합병원에 한한다)',
      criteriaText: '･3미터',
      rules: [
        {uses: ['전시장', '동식물원', '운수시설', '종합병원'], distanceM: '3'},
      ],
    },
    {
      key: '인접대지경계선 마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 다중이 이용하는 건축물로서 문화 및 집회시설(전시장 및 동·식물원에 한한다), 운수시설, 의료시설(종합병원에 한한다)',
      criteriaText:
        '･1.5미터(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)',
      rules: [
        ...exceptSprinkledInCommercial({
          uses: ['전시장', '동식물원', '운수시설', '종합병원'],
          distanceM: '1.5',
        }),
      ],
    },
    {
      key: '건축선 바목(1)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(1) 아파트',
      criteriaText: '･5미터',
      rules: [{uses: ['아파트'], distanceM: '5'}],
    },
    {
      key: '인접대지경계선 바목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택\n(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n(1) 아파트',
      criteriaText: '․5미터',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['아파트'], distanceM: '5'}),
      ],
    },
    {
      key: '건축선 바목(2)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(2) 연립주택',
      criteriaText: '･3미터',
      rules: [{uses: ['연립주택'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 바목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택\n(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n(2) 연립주택',
      criteriaText: '․3미터',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['연립주택'], distanceM: '3'}),
      ],
    },
    {
      key: '건축선 바목(3)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(3) 다세대주택',
      criteriaText: '･2미터',
      rules: [{uses: ['다세대주택'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 바목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택\n(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n(3) 다세대주택',
      criteriaText: '․2미터',
      rules: [
        ...exceptSprinkledInCommercial({uses: ['다세대주택'], distanceM: '2'}),
      ],
    },
    {
      key: '건축선 사목(1)',
      boundary: '건축선',
      facilityText: '사. 그 밖에 건축물\n(1) 단독주택 중 다가구주택·다중주택',
      criteriaText: '･1미터',
      rules: [{uses: ['다가구주택', '다중주택'], distanceM: '1'}],
    },
    {
      key: '인접대지경계선 사목(1)',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물\n(1) 단독주택 중 다가구주택·다중주택',
      criteriaText: '․1미터',
      rules: [{uses: ['다가구주택', '다중주택'], distanceM: '1'}],
    },
    {
      key: '건축선 사목(2)',
      boundary: '건축선',
      facilityText: '사. 그 밖에 건축물\n(2) 노유자시설',
      criteriaText: '･2미터',
      rules: [{uses: ['노유자시설'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 사목(2)',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물\n(2) 노유자시설',
      criteriaText: '․1미터',
      rules: [{uses: ['노유자시설'], distanceM: '1'}],
    },
    {
      key: '건축선 사목(3)',
      boundary: '건축선',
      facilityText: '사. 그 밖에 건축물\n(3) 위험물저장 및 처리시설',
      criteriaText: '･3미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 사목(3)',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물\n(3) 위험물저장 및 처리시설',
      criteriaText: '․3미터',
      rules: [{uses: ['위험물 저장 및 처리 시설'], distanceM: '3'}],
    },
    {
      key: '건축선 사목(4)',
      boundary: '건축선',
      facilityText: '사. 그 밖에 건축물\n(4) 숙박시설',
      criteriaText: '･2미터',
      rules: [{uses: ['숙박시설'], distanceM: '2'}],
    },
    {
      key: '인접대지경계선 사목(4)',
      boundary: '인접대지경계선',
      facilityText: '사. 그 밖에 건축물\n(4) 숙박시설',
      criteriaText: '․1미터',
      rules: [{uses: ['숙박시설'], distanceM: '1'}],
    },
    {
      key: '건축선 사목가목 1번째',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이하',
      criteriaText: '･1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '200.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '1',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '200.01', distanceM: '1'},
      ],
    },
    {
      key: '인접대지경계선 사목가목 1번째',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이하',
      criteriaText: '․1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          maxFloorAreaSqm: '200.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '1',
        },
        {uses: ['도축장', '도계장'], maxFloorAreaSqm: '200.01', distanceM: '1'},
      ],
    },
    {
      key: '건축선 사목나목',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축물\n나) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 초과 330제곱 미터 이하',
      criteriaText: '･2미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '200.01',
          maxFloorAreaSqm: '330.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '2',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '200.01',
          maxFloorAreaSqm: '330.01',
          distanceM: '2',
        },
      ],
    },
    {
      key: '인접대지경계선 사목나목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축물\n나) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 초과 330제곱 미터 이하',
      criteriaText: '․2미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '200.01',
          maxFloorAreaSqm: '330.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '2',
        },
        {
          uses: ['도축장', '도계장'],
          minFloorAreaSqm: '200.01',
          maxFloorAreaSqm: '330.01',
          distanceM: '2',
        },
      ],
    },
    {
      key: '건축선 사목가목 2번째',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 330제곱미터 초과',
      criteriaText: '･3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '330.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '3',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '330.01', distanceM: '3'},
      ],
    },
    {
      key: '인접대지경계선 사목가목 2번째',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 330제곱미터 초과',
      criteriaText: '․3미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          minFloorAreaSqm: '330.01',
          conditions: [applies('기타', '축사(양잠·양봉·양어시설·관리사 제외)')],
          distanceM: '3',
        },
        {uses: ['도축장', '도계장'], minFloorAreaSqm: '330.01', distanceM: '3'},
      ],
    },
    {
      key: '건축선 항목',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 330제곱미터 초과',
      criteriaText:
        '(단,「가축분뇨의 관리 및 이용에 관한법률」〔법률 제12516호, 2014.3.24.일부개정〕부칙 제9조의 규정에 따른 무허가 축사 적법화 대상 건축물의 경우 해당조항에서 정한 기한까지는 건축선 으로부터 1미터 이상으로 한다)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 적법화 대상 건축물')],
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 항목',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축물\n가) 해당 용도로 사용되는 바닥면적의 합계가 330제곱미터 초과',
      criteriaText:
        '(단,「가축분뇨의 관리 및 이용에 관한법률」〔법률 제12516호, 2014.3.24.일부개정〕부칙 제9조의 규정에 따른 무허가 축사 적법화 대상 건축물의 경우 해당조항에서 정한 기한까지는 인접대지경계선으로부터 0.5미터 이상으로 한다)',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [applies('별도대상', '무허가 축사 적법화 대상 건축물')],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '건축선 가목(6)',
      boundary: '건축선',
      facilityText: '(6) 자원순환 관련 시설, 묘지 관련 시설',
      criteriaText: '･3미터',
      rules: [{uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 가목(6)',
      boundary: '인접대지경계선',
      facilityText: '(6) 자원순환 관련 시설, 묘지 관련 시설',
      criteriaText: '․5미터',
      rules: [{uses: ['자원순환 관련 시설', '묘지 관련 시설'], distanceM: '5'}],
    },
    {
      key: '건축선 가목(7)',
      boundary: '건축선',
      facilityText: '(7) 장례식장',
      criteriaText: '･5미터',
      rules: [{uses: ['장례식장'], distanceM: '5'}],
    },
    {
      key: '인접대지경계선 가목(7)',
      boundary: '인접대지경계선',
      facilityText: '(7) 장례식장',
      criteriaText: '․5미터',
      rules: [{uses: ['장례식장'], distanceM: '5'}],
    },
  ],
  sourceText:
    '제42조(대지안의 공지)\n① 법 제58조와 영 제80조의2에 따른 대지 안의 공지는  "별표 3"에서 정하는 거리 이상을 띄어야 한다.\n② 제1항에도 불구하고 법 제59조에 따라 맞벽건축 또는 연결 복도를 설치하는 부분에 대하여는 이를 적용하지 아니한다.\n〔별표 3〕<개정 2025. 12. 15.>\n대지안의 공지 (제42조제1항 관련)\n대상 건축물\n건축선으로부터 건축물 까지 띄어야 하는 거리\n인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n가. 전용주거지역(공동주택을 제외한다)\n-\n1.5미터\n나. 그 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장을 제외한다)\n･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터\n･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터\n다. 그 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다)\n･주거지역 : 6미터\n･준공업지역 : 1.5미터\n･그 밖의 지역 : 3미터\n-\n라. 그 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 문화 및 집회시설(전시장 및 동·식물원을 제외한다), 종교시설, 판매시설, 숙박시설(일반숙박시설은 제외한다)\n･3미터\n･1.5미터(상업지역 제외)\n마. 다중이 이용하는 건축물로서 문화 및 집회시설(전시장 및 동·식물원에 한한다), 운수시설, 의료시설(종합병원에 한한다)\n･3미터\n･1.5미터(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n바. 공동주택\n(상업지역에 건축하는 건축물로서 스프링클러나 그 밖에 이와 비슷한 자동식 소화설비를 설치한 건축물은 제외)\n(1) 아파트\n･5미터\n․5미터\n(2) 연립주택\n･3미터\n․3미터\n(3) 다세대주택\n･2미터\n․2미터\n대상 건축물\n건축선으로부터 건축물 까지 띄어야 하는 거리\n인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n사. 그 밖에 건축물\n(1) 단독주택 중 다가구주택·다중주택\n･1미터\n․1미터\n(2) 노유자시설\n･2미터\n․1미터\n(3) 위험물저장 및 처리시설\n･3미터\n․3미터\n(4) 숙박시설\n･2미터\n․1미터\n(5) 동물 및 식물관련시설 중 축사(양잠, 양봉,\n양어시설 및 관리사는 제외한다)\n·도축장·도계장\n가) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 이하\n･1미터\n․1미터\n나) 해당 용도로 사용되는 바닥면적의 합계가 200제곱미터 초과 330제곱 미터 이하\n･2미터\n․2미터\n가) 해당 용도로 사용되는 바닥면적의 합계가 330제곱미터 초과\n･3미터\n․3미터\n(단,「가축분뇨의 관리 및 이용에 관한법률」〔법률 제12516호, 2014.3.24.일부개정〕부칙 제9조의 규정에 따른 무허가 축사 적법화 대상 건축물의 경우 해당조항에서 정한 기한까지는 건축선 으로부터 1미터 이상으로 한다)\n(단,「가축분뇨의 관리 및 이용에 관한법률」〔법률 제12516호, 2014.3.24.일부개정〕부칙 제9조의 규정에 따른 무허가 축사 적법화 대상 건축물의 경우 해당조항에서 정한 기한까지는 인접대지경계선으로부터 0.5미터 이상으로 한다)\n(6) 자원순환 관련 시설, 묘지 관련 시설\n･3미터\n․5미터\n(7) 장례식장\n･5미터\n․5미터',
})
