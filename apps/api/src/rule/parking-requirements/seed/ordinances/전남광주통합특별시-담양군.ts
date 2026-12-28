import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  BY_HOUSEHOLDS,
  BY_SEATS,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  MULTI_HOUSEHOLD,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 담양군 주차장 조례 제15조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전남광주통합특별시 담양군',
  title: '담양군 주차장 조례',
  serialNo: '2159627',
  promulgationNo: '3094',
  effectiveFrom: '2026-08-10',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2159627',
  article: '제15조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      note: '조례 제15조제3항은 주차대수의 단수가 1대 미만이면 1대로 보지만, 별표 2 비고는 소수점 이하 0.5 이상만 1대로 봅니다. 계산값에 소수가 있으면 확인해야 합니다.',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('50'),
      facilityText: '1. 위락시설',
      criteriaText: '○ 시설면적 50㎡당 1대(시설면적/50㎡)',
    },
    {
      key: '제2호',
      uses: ['문화 및 집회시설', '운수시설', '방송통신시설 방송국'],
      excludedUses: ['관람장'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 운수시설, 방송통신시설 중 방송국',
      criteriaText: '○ 시설면적 150㎡당 1대(시설면적/150㎡)',
    },
    {
      key: '제2-1호',
      uses: ['업무시설'],
      excludedUses: ['외국공관'],
      formula: perSqm('100'),
      facilityText: '2-1. 업무시설(외국공관은 제외한다)',
      criteriaText: '○ 시설면적 100㎡당 1대(시설면적/100㎡)',
    },
    {
      key: '제2-2호',
      uses: ['종교시설', '판매시설', '의료시설', '운동시설', '장례시설'],
      excludedUses: [
        '정신병원',
        '요양병원',
        '격리병원',
        '골프장',
        '골프연습장',
        '옥외수영장',
      ],
      formula: perSqm('80'),
      facilityText:
        '2-2. 종교시설, 판매시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 장례시설',
      criteriaText: '○ 시설면적 80㎡당 1대\n(시설면적/80㎡)',
    },
    {
      key: '제3호',
      uses: [
        ...PUBLIC_NEIGHBORHOOD,
        '세탁소',
        '총포판매소',
        '사진관',
        '표구점',
        '독서실',
        '기원',
      ],
      formula: perSqm('200'),
      facilityText:
        '3. ｢건축법 시행령｣ 별표 1 제1종 근린생활시설 중 가 목 소매점, 나 목 제과점, 다 목 세탁소, 마 목 탁구장, 체육도장, 바 목 공공업무시설, 사 목 주민이 공동으로 이용하는 시설, 2종 근린생활시설 중 마 목 총포판매소, 바 목 사진관, 표구점, 사 목 게임 관련 시설, 카 목 학원, 교습소, 직업훈련소, 타 목 독서실, 기원, 하 목 일반업무시설, 거 목 다중생활시설, 너 목 물품의 제조·가공·수리 등을 위한 시설',
      criteriaText: '○ 시설면적 200㎡당 1대\n(시설면적/200㎡)',
    },
    {
      key: '제3호-2',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      formula: {
        kind: '별도기준',
        note: '조례가 근린생활시설을 건축법 시행령 별표 1의 목별로 나누어 200㎡당 1대(별표 2 제3호)와 100㎡당 1대(제3-1호)로 정합니다. 어느 목인지 확인해야 합니다.',
      },
      facilityText:
        '3. ｢건축법 시행령｣ 별표 1 제1종 근린생활시설 중 가 목 소매점, 나 목 제과점, 다 목 세탁소, 마 목 탁구장, 체육도장, 바 목 공공업무시설, 사 목 주민이 공동으로 이용하는 시설, 2종 근린생활시설 중 마 목 총포판매소, 바 목 사진관, 표구점, 사 목 게임 관련 시설, 카 목 학원, 교습소, 직업훈련소, 타 목 독서실, 기원, 하 목 일반업무시설, 거 목 다중생활시설, 너 목 물품의 제조·가공·수리 등을 위한 시설',
      criteriaText: '○ 시설면적 200㎡당 1대\n(시설면적/200㎡)',
    },
    {
      key: '제3-1호',
      uses: [
        '휴게음식점',
        '이용원',
        '미용원',
        '목욕장',
        '의원',
        '치과의원',
        '한의원',
        '조산원',
        '서점',
        '일반음식점',
        '장의사',
        '안마시술소',
        '노래연습장',
        '숙박시설',
      ],
      formula: perSqm('100'),
      facilityText:
        '3-1. ｢건축법 시행령｣ 별표 1 제1종 근린생활시설 중 나 목 휴게음식점 다 목 이용원, 미용원, 목욕장, 라 목 주민의 진료·치료 등을 위한 시설 아 목 주민의 생활에 필요한 에너지공급·통신서비스제공이나 급수·배수와 관련된 시설, 자 목 일반업무시설 2종 근린생활시설 중 가 목 공연장, 나 목 종교집회장, 다 목 자동차영업소, 라 목 서점, 아 목 휴게음식점, 제과점 등 자 목 일반음식점, 차 목 장의사, 동물병원, 동물미용실, 그 밖에 이와 유사한 것, 파 목 주민의 체육 활동을 위한 시설, 더 목 단란주점, 러 목 안마시술소, 노래연습장 15호 숙박시설a',
      criteriaText: '○ 시설면적 100㎡당 1대\n(시설면적/100㎡)',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '100', '50'),
      facilityText: '4. 단독주택 중 단독주택, 다중주택, 공관(公館)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 100㎡ 이하 : 1대\n○ 시설면적 100㎡ 초과 : 1대에 100㎡를 초과하는 50㎡당 1대를 더한 대수 [1+{(시설면적-100㎡)/50㎡}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '전용면적의 합계를 기준으로 다음에서 정하는 면적당 대수의 비율로 산정한 주차대수 이상의 주차장을 설치하되, 「주택법 시행령」 제3조제1항제1호에 따른 아파트의 경우 세대당 1.2대(세대당 전용면적이 60제곱미터 이하인 경우에는 1.05대) 이상이 되도록 하여야 한다.\n○｢주택법｣에 따른 사업계획승인 대상은 아래 기준을 따른다.\n��전용면적 85㎡ 이하 : 88㎡당 1대\n��전용면적 85㎡ 초과 : 68㎡당 1대\n○｢건축법｣에 따른 건축허가·신고대상은 아래 기준을 따른다.\n��전용면적 85㎡ 이하 : 55㎡당 1대\n��전용면적 85㎡ 초과 : 68㎡당 1대',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 10대 (홀의 수×10)\n○ 골프연습장 : 1타석당 1대 (타석의 수×1)\n○ 옥외수영장 : 정원 15 명당 1대 (정원/15명)\n○ 관람장 : 정원 100명 당 1대 (정원/100명)',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText: '7. 수련시설, 공장(아파트형 은 제외한다), 발전시설',
      criteriaText: '○ 시설면적 350㎡당 1대\n(시설면적/350㎡)',
    },
    {
      key: '제8호',
      uses: ['창고시설', '학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '8. 창고시설 및 학생용 기숙사',
      criteriaText: '○ 시설면적 400㎡당 1대\n(시설면적/400㎡)',
    },
    {
      key: '제9호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('300'),
      facilityText: '9. 그 밖의 건축물',
      criteriaText: '○ 시설면적 300㎡당 1대\n(시설면적/300㎡)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 ｢건축법 시행령｣ 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
