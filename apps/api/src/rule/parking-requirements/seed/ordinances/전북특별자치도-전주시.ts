import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  PUBLIC_NEIGHBORHOOD,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 전주시 주차장 조례 제13조제1항, 별표 7. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '전북특별자치도 전주시',
  title: '전주시 주차장 조례',
  serialNo: '2187543',
  promulgationNo: '4399',
  effectiveFrom: '2026-11-13',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2187543',
  article: '제13조제1항, 별표 7',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['생활숙박시설'],
      note: '면적 기준과 호실당 대수 가운데 많은 쪽을 적용합니다. 호실 수를 확인해야 합니다.',
    },
    {
      uses: ['금융업소'],
      fromSqm: '500',
      note: '전북핀테크육성지구 안의 금융업소는 150㎡당 1대입니다(별표 7 제2호 단서).',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 80제곱미터당 1대',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '판매시설',
        '운수시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원․요양병원 및 격리병원을 제외 한다), 운동시설(골프장․ 골프연습장 및 옥외수영장을 제외한다), 업무시설(외국 공관 및 오피스텔을 제외한다), 공공 용시설 중 방송국, 장례식장',
      criteriaText:
        '시설면적 120제곱미터당 1대. 다만, 예식 장ㆍ장례식장은 시설면적 80제곱미터당 1 대로 하고, 「전북특별자치도 설치 및 글 로 벌생명경제도시 조성을 위한 특별법」 제71조에 따라 지정된 전북핀테크육성지 구 안의 「건축법 시행령」 별표 1 제14 호나목에 따른 일반업무시설 중 금융업소 는 시설면적 150제곱미터당 1대로 한다. 부설주차장의 설치 자주식주차장을 법정 대수의 50퍼센트 이상 확보.',
    },
    {
      key: '제2호-2',
      uses: ['예식장', '장례시설'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원․요양병원 및 격리병원을 제외 한다), 운동시설(골프장․ 골프연습장 및 옥외수영장을 제외한다), 업무시설(외국 공관 및 오피스텔을 제외한다), 공공 용시설 중 방송국, 장례식장',
      criteriaText:
        '시설면적 120제곱미터당 1대. 다만, 예식 장ㆍ장례식장은 시설면적 80제곱미터당 1 대로 하고, 「전북특별자치도 설치 및 글 로 벌생명경제도시 조성을 위한 특별법」 제71조에 따라 지정된 전북핀테크육성지 구 안의 「건축법 시행령」 별표 1 제14 호나목에 따른 일반업무시설 중 금융업소 는 시설면적 150제곱미터당 1대로 한다. 부설주차장의 설치 자주식주차장을 법정 대수의 50퍼센트 이상 확보.',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150제곱미터당 1대.\n숙박시설 중 생활숙박시설은 시설면적 100제곱미터당 1대 또는 호실당 0.7대로 하며, 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설[「건축법 시행령」 별표 1 제3호바목 및 사목(공중화장실, 대피소, 지역아동센터는 제외한다)은 제외한다], 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '시설면적 150제곱미터당 1대.\n숙박시설 중 생활숙박시설은 시설면적 100제곱미터당 1대 또는 호실당 0.7대로 하며, 이중 주차대수가 많은 것을 적용한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '시설면적 50제곱미터초과 150제곱미터 이 하는 1대, 시설면적 150제곱미터초과의 경 우에는 1대에 150제곱미터를 초과하는 100제곱미터당 1대를 더한 대수.',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택․공동주택(기숙사를 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '「주택건설기준 등에 관한 규정」 제27조 제1항에 따라 산정된 주차대수.\n이 경우 오피스텔의 전용면적은 공동주 택의 전용면적 산정방법을 따르고 부설 주차장 설치는 자주식으로 한다.\n「주택법 시행령」 제10조제1항제1호에 따른 소형 주택은 세대당 0.9대(세대당 전용면적이 30제곱미터 미만인 경우에는 0.7대)이상이 되도록 주차장을 설치한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장․ 골프연습장 ․ 옥외수영장 ․ 관람장',
      criteriaText:
        '골프장의 경우에는 1홀당 10대,\n골프연습장의 경우에는 1타석당 1대,\n옥외수영장의 경우에는 정원 15인당 1대,\n관람장의 경우에는 정원 100인당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('350'),
      facilityText:
        '7. 수련시설, 공장(「산업집적활성화 및 공장설립에 관한 법률」에 따른 지식산업센터는 제외한다), 발전시설',
      criteriaText: '시설면적 350제곱미터당 1대',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('350'),
      facilityText: '8. 창고시설',
      criteriaText: '시설면적 350제곱미터당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('350'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '시설면적 350제곱미터당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('350'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '시설면적 350제곱미터당 1대',
    },
    {
      key: '제11호',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '11. 기타 시설물',
      criteriaText:
        '시설면적 250제곱미터당 1대\n다만, 산업집적법에 따른 지식산업센터는\n시설면적 150제곱미터당 1대',
    },
    {
      key: '제11호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '11. 기타 시설물',
      criteriaText:
        '시설면적 250제곱미터당 1대\n다만, 산업집적법에 따른 지식산업센터는\n시설면적 150제곱미터당 1대',
    },
  ],
})
