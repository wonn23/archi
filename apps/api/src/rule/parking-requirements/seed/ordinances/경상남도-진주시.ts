import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  MULTI_HOUSEHOLD,
  NEIGHBORHOOD_AND_LODGING,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
  perSqmFrom,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 진주시 주차장 조례 제15조, 별표 8. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경상남도 진주시',
  title: '진주시 주차장 조례',
  serialNo: '1816703',
  promulgationNo: '1876',
  effectiveFrom: '2023-06-05',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=1816703',
  article: '제15조, 별표 8',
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
      formula: perSqm('80'),
      facilityText: '1. 위락시설',
      criteriaText: '○시설면적 80㎡당 1대',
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
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('120'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원ㆍ요양병원 및 격리병원은 제외한다), 운동시설(골프장ㆍ골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국',
      criteriaText: '○시설면적 120㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('130'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사7목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 130㎡당 1대. 다만, 고시원은 시설 면적 100㎡당 1대',
    },
    {
      key: '제3호-2',
      uses: ['다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사7목은 제외한다), 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '○시설면적 130㎡당 1대. 다만, 고시원은 시설 면적 100㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택(다가구주택은 제외한다)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 150㎡ 이하 : 1대\n○ 시설면적 150㎡ 초과 : 1대에 150㎡를 초과\n하는 100㎡당 1대를 더한 대수[1+{(시설면적-150)/100}]',
    },
    {
      key: '제5호',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사는 제외한다), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수로 하되 주차대수가 세대(호실)당 1대에 미달되는 경우에는 세대(호실)당 1대 이상으로 한다. 이 경우 다가구주택 및 오피스텔의 전용면적은 공동주택의 전용면적 산정방법을 따른다. 다만, 「주택법 시행령」제10조제1항제1호에 따른 소형주택은 세대당 0.9대(세대당 전용면적이 30㎡ 미만인 경우에는 0.7대) 이상으로 한다.',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○골프장: 1홀당 10대\n○골프연습장: 1타석당 1대\n○옥외수영장: 정원 15명당 1대\n○관람장: 정원 100명당 1대',
    },
    {
      key: '제7호',
      uses: ['수련시설', '발전시설'],
      formula: perSqm('300'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○시설면적 300㎡당 1대. 다만, 시설면적이 10,000㎡ 이상인 공장의 경우에는 시설면적 400㎡당 1대로 한다.',
    },
    {
      key: '제7호-2',
      uses: ['공장'],
      excludedUses: ['지식산업센터'],
      formula: perSqmFrom('300', '10000', '400'),
      facilityText: '7. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '○시설면적 300㎡당 1대. 다만, 시설면적이 10,000㎡ 이상인 공장의 경우에는 시설면적 400㎡당 1대로 한다.',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '○시설면적 300㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText: '9. 학생용 기숙사',
      criteriaText: '○시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      uses: ['데이터센터'],
      formula: perSqm('400'),
      facilityText: '10. 방송통신시설 중 데이터센터',
      criteriaText: '○시설면적 400㎡당 1대',
    },
    {
      key: '제11호',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '11. 그 밖의 건축물',
      criteriaText: '○시설면적 200㎡당 1대',
    },
  ],
})
