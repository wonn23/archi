import {
  applies,
  defineSetbackRules,
  excludes,
  NOT_INDUSTRIAL_COMPLEX,
} from '@/setback/seed/definition'
import {
  COMMERCIAL_ZONES,
  EXCLUSIVE_RESIDENTIAL_ZONES,
  GENERAL_RESIDENTIAL_ZONES,
} from '@/setback/utils/zone-groups'

/** 아산시 건축 조례 제37조, 별표 4. 2026-12-25 법제처 원문(2026-11-16 시행본)과 대조했다. */
export default defineSetbackRules({
  authorityLevel: '조례',
  jurisdiction: '충청남도 아산시',
  sourceTitle: '아산시 건축 조례',
  sourceArticle: '제37조, 별표 4',
  officialId: '2187195',
  promulgationNo: '2771',
  effectiveFrom: '2026-11-16',
  effectiveTo: null,
  verificationStatus: '원문대조',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2187195',
  items: [
    {
      key: '인접대지경계선 가목',
      boundary: '인접대지경계선',
      facilityText:
        '가. 전용주거지역에서 건축하는 건축물 (공동주택을 제외 한다)',
      criteriaText: '1미터',
      rules: [
        {
          excludedUses: ['공동주택'],
          zones: EXCLUSIVE_RESIDENTIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 나목(1)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장과 연면적 200제곱미터 이하의 사무실 및 경비실 등 공장부속 건축물은 제외한다)\n(1) 준공업지역',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [
            excludes('기타', '연면적 200㎡ 이하의 공장 부속건축물'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '인접대지경계선 나목(1)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장과 연면적 200제곱미터 이하의 사무실 및 경비실 등 공장부속 건축물은 제외한다)\n(1) 준공업지역',
      criteriaText: '1미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [
            excludes('기타', '연면적 200㎡ 이하의 공장 부속건축물'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 나목(2)',
      boundary: '건축선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장과 연면적 200제곱미터 이하의 사무실 및 경비실 등 공장부속 건축물은 제외한다)\n(2) 준공업지역 외의 지역\n(가) 연면적 1천 제곱미터 미만\n(나) 연면적 1천 제곱미터 이상',
      criteriaText: '3미터\n3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [
            excludes('기타', '연면적 200㎡ 이하의 공장 부속건축물'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 나목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장과 연면적 200제곱미터 이하의 사무실 및 경비실 등 공장부속 건축물은 제외한다)\n(2) 준공업지역 외의 지역\n(가) 연면적 1천 제곱미터 미만\n(나) 연면적 1천 제곱미터 이상',
      criteriaText: '1.5미터\n3미터',
      rules: [
        {
          uses: ['공장'],
          minFloorAreaSqm: '500',
          maxFloorAreaSqm: '1000',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [
            excludes('기타', '연면적 200㎡ 이하의 공장 부속건축물'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '1.5',
        },
        {
          uses: ['공장'],
          minFloorAreaSqm: '1000',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [
            excludes('기타', '연면적 200㎡ 이하의 공장 부속건축물'),
            NOT_INDUSTRIAL_COMPLEX,
          ],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 다목(1)',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.)\n(1) 준공업지역',
      criteriaText: '1.5미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          zones: ['준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '건축선 다목(2)',
      boundary: '건축선',
      facilityText:
        '다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.)\n(2) 준공업지역 외의 지역',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['창고시설'],
          minFloorAreaSqm: '500',
          excludedZones: ['전용공업지역', '일반공업지역', '준공업지역'],
          conditions: [NOT_INDUSTRIAL_COMPLEX],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 라목',
      boundary: '건축선',
      facilityText:
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설전시장 및 동․식물원을 제외한다), 종교시설',
      criteriaText: '3미터',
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
        '라. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설전시장 및 동․식물원을 제외한다), 종교시설',
      criteriaText: '1.5미터\n(상업지역 제외)',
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
        '마. 다중이 이용하는 건축물로 운수시설, 의료시설 중 종합병원',
      criteriaText: '3미터',
      rules: [{uses: ['운수시설', '종합병원'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 마목',
      boundary: '인접대지경계선',
      facilityText:
        '마. 다중이 이용하는 건축물로 운수시설, 의료시설 중 종합병원',
      criteriaText: '1.5미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['운수시설', '종합병원'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '건축선 바목(1)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(1) 아파트',
      criteriaText: '6미터',
      rules: [{uses: ['아파트'], distanceM: '6'}],
    },
    {
      key: '인접대지경계선 바목(1)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n(1) 아파트',
      criteriaText: '6미터\n(상업지역 제외)',
      rules: [
        {uses: ['아파트'], excludedZones: COMMERCIAL_ZONES, distanceM: '6'},
      ],
    },
    {
      key: '건축선 바목(2)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(2) 도시형생활주택 (원룸형 주택)',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['도시형생활주택'],
          conditions: [applies('기타', '원룸형 주택')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '인접대지경계선 바목(2)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n(2) 도시형생활주택 (원룸형 주택)',
      criteriaText: '3미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [applies('기타', '원룸형 주택')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '건축선 바목(3)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(3) 연립주택',
      criteriaText: '3미터',
      rules: [{uses: ['연립주택'], distanceM: '3'}],
    },
    {
      key: '인접대지경계선 바목(3)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n(3) 연립주택',
      criteriaText: '3미터\n(상업지역 제외)',
      rules: [
        {uses: ['연립주택'], excludedZones: COMMERCIAL_ZONES, distanceM: '3'},
      ],
    },
    {
      key: '건축선 바목(4)',
      boundary: '건축선',
      facilityText:
        '바. 공동주택\n(4) 도시형생활주택 (단지형 연립주택\n및 단지형 다세대주택)',
      criteriaText: '2미터',
      rules: [
        {
          uses: ['도시형생활주택'],
          conditions: [
            applies('기타', '단지형 연립주택 또는 단지형 다세대주택'),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '인접대지경계선 바목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '바. 공동주택\n(4) 도시형생활주택 (단지형 연립주택\n및 단지형 다세대주택)',
      criteriaText: '2미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['도시형생활주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            applies('기타', '단지형 연립주택 또는 단지형 다세대주택'),
          ],
          distanceM: '2',
        },
      ],
    },
    {
      key: '건축선 바목(5)',
      boundary: '건축선',
      facilityText: '바. 공동주택\n(5) 다세대주택',
      criteriaText: '1.5미터',
      rules: [{uses: ['다세대주택'], distanceM: '1.5'}],
    },
    {
      key: '인접대지경계선 바목(5)',
      boundary: '인접대지경계선',
      facilityText: '바. 공동주택\n(5) 다세대주택',
      criteriaText: '1.5미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['다세대주택'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1.5',
        },
      ],
    },
    {
      key: '건축선 사목(가)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(가) 가구당 및 복도 등 창문 면적 0.5제곱미터 초과',
      criteriaText: '1미터',
      rules: [
        {
          uses: ['다가구주택', '다중주택'],
          conditions: [
            applies('기타', '가구당 및 복도 등 창문면적 0.5㎡ 초과'),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 사목(가)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(가) 가구당 및 복도 등 창문 면적 0.5제곱미터 초과',
      criteriaText: '1미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['다가구주택', '다중주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            applies('기타', '가구당 및 복도 등 창문면적 0.5㎡ 초과'),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 사목(나)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(나) 가구당 및 복도 등 창문 면적 0.5제곱미터 이하',
      criteriaText: '0.5미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['다가구주택', '다중주택'],
          excludedZones: COMMERCIAL_ZONES,
          conditions: [
            excludes('기타', '가구당 및 복도 등 창문면적 0.5㎡ 초과'),
          ],
          distanceM: '0.5',
        },
      ],
    },
    {
      key: '건축선 사목(2)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(2) 라목에 해당하지 않는 숙박시설',
      criteriaText: '2미터',
      rules: [
        {uses: ['일반숙박시설'], distanceM: '2'},
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설'],
          maxFloorAreaSqm: '1000',
          distanceM: '2',
        },
      ],
    },
    {
      key: '인접대지경계선 사목(2)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(2) 라목에 해당하지 않는 숙박시설',
      criteriaText: '1미터\n(상업지역 제외)',
      rules: [
        {
          uses: ['일반숙박시설'],
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
        {
          uses: ['숙박시설'],
          excludedUses: ['일반숙박시설'],
          maxFloorAreaSqm: '1000',
          excludedZones: COMMERCIAL_ZONES,
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 사목(3)',
      boundary: '건축선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(3) 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외)․도축장․도계장',
      criteriaText: '5미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies('기타', '축사(양잠·양봉·양어시설·곤충사육시설 제외)'),
          ],
          distanceM: '5',
        },
        {uses: ['도축장', '도계장'], distanceM: '5'},
      ],
    },
    {
      key: '인접대지경계선 사목(3)',
      boundary: '인접대지경계선',
      facilityText:
        '사. 그 밖에 건축조례가 정하는 건축물\n(3) 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외)․도축장․도계장',
      criteriaText: '5미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies('기타', '축사(양잠·양봉·양어시설·곤충사육시설 제외)'),
          ],
          distanceM: '5',
        },
        {uses: ['도축장', '도계장'], distanceM: '5'},
      ],
    },
    {
      key: '건축선 항목',
      boundary: '건축선',
      facilityText:
        '단, 영 제115조의4제1항제6호에 해당하는 경우 건축물의 건축시기에 따라 아래의 대지안의 공지 기준을 적용할 수 있다.\n- 2007. 1. 4. 이전\n- 2007. 1. 5. ∼ 2013. 2. 20.\n- 2013. 2. 21. ∼ 법률 제12516호 「가축분뇨의 관리 및 이용에 관한 법률」 일부개정법률 부칙 제9조 따라 같은 조 제1항 각 호에 따른 기간까지 (영 제115조의4제1항제6호에 해당하는 건축물의 부속 퇴비사로 한정한다.)',
      criteriaText: '-\n1미터\n1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies(
              '별도대상',
              '영 제115조의4제1항제6호의 건축물(2007.1.5. 이후 건축)',
            ),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '인접대지경계선 항목',
      boundary: '인접대지경계선',
      facilityText:
        '단, 영 제115조의4제1항제6호에 해당하는 경우 건축물의 건축시기에 따라 아래의 대지안의 공지 기준을 적용할 수 있다.\n- 2007. 1. 4. 이전\n- 2007. 1. 5. ∼ 2013. 2. 20.\n- 2013. 2. 21. ∼ 법률 제12516호 「가축분뇨의 관리 및 이용에 관한 법률」 일부개정법률 부칙 제9조 따라 같은 조 제1항 각 호에 따른 기간까지 (영 제115조의4제1항제6호에 해당하는 건축물의 부속 퇴비사로 한정한다.)',
      criteriaText: '-\n1미터\n1미터',
      rules: [
        {
          uses: ['동물 및 식물 관련 시설'],
          conditions: [
            applies(
              '별도대상',
              '영 제115조의4제1항제6호의 건축물(2007.1.5. 이후 건축)',
            ),
          ],
          distanceM: '1',
        },
      ],
    },
    {
      key: '건축선 마목(4)',
      boundary: '건축선',
      facilityText:
        '(4) 장례식장 (의료시설의 부수시설에 해당하는 것을 포함한다)',
      criteriaText: '6미터',
      rules: [{uses: ['장례식장'], distanceM: '6'}],
    },
    {
      key: '인접대지경계선 마목(4)',
      boundary: '인접대지경계선',
      facilityText:
        '(4) 장례식장 (의료시설의 부수시설에 해당하는 것을 포함한다)',
      criteriaText: '6미터',
      rules: [{uses: ['장례식장'], distanceM: '6'}],
    },
    {
      key: '건축선 마목(5)',
      boundary: '건축선',
      facilityText:
        '(5) 위험물저장 및 처리시설(기계식 세차설비 제외), 자원순환 관련시설',
      criteriaText: '3미터',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          conditions: [excludes('기타', '기계식 세차설비')],
          distanceM: '3',
        },
        {uses: ['자원순환 관련 시설'], distanceM: '3'},
      ],
    },
    {
      key: '인접대지경계선 마목(5)',
      boundary: '인접대지경계선',
      facilityText:
        '(5) 위험물저장 및 처리시설(기계식 세차설비 제외), 자원순환 관련시설',
      criteriaText: '6미터',
      rules: [
        {
          uses: ['위험물 저장 및 처리 시설'],
          conditions: [excludes('기타', '기계식 세차설비')],
          distanceM: '6',
        },
        {uses: ['자원순환 관련 시설'], distanceM: '6'},
      ],
    },
    {
      key: '제37조제3항',
      boundary: '건축선',
      facilityText:
        '「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제2항에 따라',
      criteriaText:
        '건축선으로부터 건축물까지 띄어야 하는 거리는 3미터로 한다.',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '3',
        },
      ],
    },
    {
      key: '제37조제4항',
      boundary: '인접대지경계선',
      facilityText:
        '「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제3항에 따라',
      criteriaText:
        '인접 대지 대지경계선으로부터 건축물까지 띄어야 하는 거리는 1.5미터로 한다.',
      rules: [
        {
          zones: [
            ...GENERAL_RESIDENTIAL_ZONES,
            '준주거지역',
            '준공업지역',
            ...COMMERCIAL_ZONES,
          ],
          conditions: [applies('별도대상', '시장정비사업 상가건물')],
          distanceM: '1.5',
        },
      ],
    },
  ],
  sourceText:
    '제37조(대지의 공지)\n① 법 제58조 및 영 제80조의2에 따라 건축선 및 인접대지 경계선으로부터 건축물의 각 부분까지 띄어야 하는 거리는 별표 4와 같다.(별표 개정 2018.12.17., 2020.11.5.)\n② 제1항에도 불구하고 다음 각 호의 어느 하나에 해당하는 건축물은 적용하지 않는다.1. 법 제59조에 따라 맞벽건축 또는 연결복도를 설치하는 건축물2. 공동주택 단지(「주택법」 제15조에 따른 승인대상에 한정한다)에 입주민 공유의 부대복리시설을 기존의 건축물과 연결하여 증축하는 경우 <개정 2021. 6. 7.>3. 지구단위계획에 따라 건축한계선이 별도로 지정된 대지의 건축 또는 용도를 변경하는 경우 <개정 2021. 6. 7.>\n③ 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제2항에 따라 건축선으로부터 건축물까지 띄어야 하는 거리는 3미터로 한다. <신설 2020. 11. 5.>\n④ 「전통시장 및 상점가 육성을 위한 특별법 시행령」 제31조의2제3항에 따라 인접 대지 대지경계선으로부터 건축물까지 띄어야 하는 거리는 1.5미터로 한다. <신설 2020. 11. 5.>\n[별표 4]\n대지의 공지 기준(제37조 관련)\n대 상 건 축 물\n건축선으로부터 건축물까지\n띄어야 하는 거리\n인접대지경계선으로부터 건축물까지 띄어야 하는 거리\n가. 전용주거지역에서 건축하는 건축물 (공동주택을 제외 한다)\n-\n1미터\n나. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 공장(전용 공업지역 및 일반공업지역 또는「산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 공장과 연면적 200제곱미터 이하의 사무실 및 경비실 등 공장부속 건축물은 제외한다)\n(1) 준공업지역\n1.5미터\n1미터\n(2) 준공업지역 외의 지역\n(가) 연면적 1천 제곱미터 미만\n(나) 연면적 1천 제곱미터 이상\n3미터\n3미터\n1.5미터\n3미터\n다. 해당 용도로 사용되는 바닥면적의 합계가 500제곱미터 이상인 창고(전용공업지역 및 일반공업지역 또는 ｢산업입지 및 개발에 관한 법률｣에 따른 산업단지에서 건축하는 창고를 제외한다.)\n(1) 준공업지역\n1.5미터\n-\n(2) 준공업지역 외의 지역\n3미터\n-\n라. 해당 용도로 사용되는 바닥면적의 합계가 1천 제곱미터 이상인 판매시설, 숙박시설(일반숙박시설은 제외한다), 문화 및 집회시설전시장 및 동․식물원을 제외한다), 종교시설\n3미터\n1.5미터\n(상업지역 제외)\n※ 단, 령 제80조의2 [별표 2] 비고 3)에 따른 부속용도에 해당하는 건축물 (별동 건축물로 한정한다)\n2미터\n1.0미터\n(상업지역 제외)\n마. 다중이 이용하는 건축물로 운수시설, 의료시설 중 종합병원\n3미터\n1.5미터\n(상업지역 제외)\n※ 단, 령 제80조의2 [별표 2] 비고 3)에 따른 부속용도에 해당하는 건축물 (별동 건축물로 한정한다)\n2미터\n1.0미터\n(상업지역 제외)\n바. 공동주택\n(1) 아파트\n6미터\n6미터\n(상업지역 제외)\n(2) 도시형생활주택 (원룸형 주택)\n3미터\n3미터\n(상업지역 제외)\n(3) 연립주택\n3미터\n3미터\n(상업지역 제외)\n(4) 도시형생활주택 (단지형 연립주택\n및 단지형 다세대주택)\n2미터\n2미터\n(상업지역 제외)\n(5) 다세대주택\n1.5미터\n1.5미터\n(상업지역 제외)\n사. 그 밖에 건축조례가 정하는 건축물\n(1) 단독주택 중 다가구․다중주택\n(가) 가구당 및 복도 등 창문 면적 0.5제곱미터 초과\n1미터\n1미터\n(상업지역 제외)\n(나) 가구당 및 복도 등 창문 면적 0.5제곱미터 이하\n-\n0.5미터\n(상업지역 제외)\n(2) 라목에 해당하지 않는 숙박시설\n2미터\n1미터\n(상업지역 제외)\n(3) 동물 및 식물관련시설 중 축사(양잠, 양봉, 양어시설, 곤충사육시설은 제외)․도축장․도계장\n5미터\n5미터\n단, 영 제115조의4제1항제6호에 해당하는 경우 건축물의 건축시기에 따라 아래의 대지안의 공지 기준을 적용할 수 있다.\n- 2007. 1. 4. 이전\n- 2007. 1. 5. ∼ 2013. 2. 20.\n- 2013. 2. 21. ∼ 법률 제12516호 「가축분뇨의 관리 및 이용에 관한 법률」 일부개정법률 부칙 제9조 따라 같은 조 제1항 각 호에 따른 기간까지 (영 제115조의4제1항제6호에 해당하는 건축물의 부속 퇴비사로 한정한다.)\n-\n1미터\n1미터\n-\n1미터\n1미터\n(4) 장례식장 (의료시설의 부수시설에 해당하는 것을 포함한다)\n6미터\n6미터\n(5) 위험물저장 및 처리시설(기계식 세차설비 제외), 자원순환 관련시설\n3미터\n6미터\n※ 비고\n1. 가구당 및 복도 등 창문 면적은 창문을 설치한 외벽면과 직접 면하는 건축선 및 대지경계선에 한하여 적용.',
})
