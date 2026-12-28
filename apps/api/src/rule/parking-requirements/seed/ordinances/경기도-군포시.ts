import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 군포시 주차장 설치 및 관리 조례 제24조, 별표 4. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 군포시',
  title: '군포시 주차장 설치 및 관리 조례',
  serialNo: '2178085',
  promulgationNo: '2428',
  effectiveFrom: '2026-10-12',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2178085',
  article: '제24조, 별표 4',
  managementZones: [],
  reviewConditions: [
    NO_EXEMPTION_CONDITION,
    {
      uses: ['장례시설'],
      note: "조례 별표에 이 용도가 적혀 있지 않습니다. 별표가 옛 용도분류를 쓰고 있을 수 있으므로 '그 밖의 건축물' 기준이 맞는지 확인해야 합니다.",
    },
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('59'),
      facilityText: '1. 위락시설',
      criteriaText: '◦ 시설면적 59㎡당 1대(시설면적/59㎡)',
    },
    {
      key: '제2호',
      uses: [
        '문화 및 집회시설',
        '종교시설',
        '운수시설',
        '판매시설',
        '의료시설',
        '운동시설',
        '업무시설',
        '방송통신시설 방송국',
      ],
      excludedUses: [...SEATED, '정신병원', '요양병원', '격리병원', '오피스텔'],
      formula: perSqm('90'),
      facilityText:
        '2. 문화 및 집회시설(관람장을 제외한다),종교시설, 운수시설, 판매시설, 의료시설(정신병원, 요양병원, 격리병원을 제외한다),운동시설(골프장, 골프연습장 및 옥외수영장을 제외한다), 업무시설(오피스텔을 제외한다), 공공용시설 중 방송국',
      criteriaText: '◦ 시설면적 90㎡당 1대(시설면적/90㎡)',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('125'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '◦ 시설면적 125㎡당 1대(시설면적/125㎡)\n◦ 생활숙박시설은 호실당 1대 이상으로 한다.',
    },
    {
      key: '제3호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호바목 및 사목을 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '◦ 시설면적 125㎡당 1대(시설면적/125㎡)\n◦ 생활숙박시설은 호실당 1대 이상으로 한다.',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('0', '87', '87'),
      facilityText: '4. 단독주택(다가구주택을 제외한다)',
      criteriaText:
        '◦ 시설면적 87㎡이하: 1대\n◦ 시설면적 87㎡초과: 1대에 87㎡당 1대를 더한 대수[1+<(시설면적-87㎡)/87㎡>]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(외국공관 안의 주택 등의 시설물 및 기숙사를 제외한다) 및 업무시설 중 오피스텔',
      criteriaText:
        '◦ 전용면적을 기준으로 85㎡이하인 경우 전용면적의 합계를 기준으로 85㎡당 1대, 전용면적이 85㎡를 초과하는 경우 70㎡당 1대로 한다.\n다만, 주차대수가 세대(가구)당 또는 호실당 1대에 미달하는 경우에는 세대(가구)당 또는 호실당 1대 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 도시형 생활주택(원룸형 주택)',
      criteriaText:
        '◦ 원룸형 주택은 세대당 또는 호실당 0.9대(세대당 전용면적이 30㎡ 미만인 경우에는 0.7대) 이상으로 한다.',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '◦ 골프장의 경우에는 0.8홀당 10대\n◦ 골프연습장의 경우에는 1타석당 1.5대\n◦ 옥외수영장의 경우에는 정원 10인당 1대\n◦ 관람장의 경우에는 정원 70인당 1대',
    },
    {
      key: '제8호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '8. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText: '◦ 시설면적 200㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['창고시설'],
      formula: perSqm('200'),
      facilityText: '9. 창고시설',
      criteriaText: '◦ 시설면적 200㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '10. 학생용 기숙사',
      criteriaText: '◦ 시설면적 400㎡당 1대',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '◦ 시설면적 200㎡당 1대(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 아파트형 공장에 해당되는 건축물은 시설면적 150㎡당 1대)',
    },
    {
      key: '제11호-2',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText:
        '◦ 시설면적 200㎡당 1대(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 아파트형 공장에 해당되는 건축물은 시설면적 150㎡당 1대)',
    },
  ],
})
