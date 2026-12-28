import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  EXEMPT,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MULTI_HOUSEHOLD,
  NO_EXEMPTION_CONDITION,
  SEATED,
  detachedHouse,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 당진시 주차장 조례 제16조제1항, 별표 2. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 당진시',
  title: '당진시 주차장 조례',
  serialNo: '2123395',
  promulgationNo: '1489',
  effectiveFrom: '2026-04-15',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2123395',
  article: '제16조제1항, 별표 2',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [
    {
      uses: ['발전시설'],
      note: '저탄시설의 옥내화 시설물은 525㎡당 1대입니다(별표 2 제8호, 별표 3 제6호).',
    },
    NO_EXEMPTION_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      region: '도시지역',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '․시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      region: '도시지역',
      uses: GENERAL_USES,
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․시설면적 100㎡당 1대로 하되, 예식장은 80㎡당 1대',
    },
    {
      key: '제2호-2',
      region: '도시지역',
      uses: ['예식장'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․시설면적 100㎡당 1대로 하되, 예식장은 80㎡당 1대',
    },
    {
      key: '제3호',
      region: '도시지역',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」“별표 1” 제3호 바목 및 사목을 제외한다) 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '․시설면적 135㎡당 1대로 하되 숙박시설 및 제2종 근린생활시설 중 고시원은 100㎡당 1대',
    },
    {
      key: '제3호-2',
      region: '도시지역',
      uses: ['숙박시설', '다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」“별표 1” 제3호 바목 및 사목을 제외한다) 제2종 근린 생활시설, 숙박시설',
      criteriaText:
        '․시설면적 135㎡당 1대로 하되 숙박시설 및 제2종 근린생활시설 중 고시원은 100㎡당 1대',
    },
    {
      key: '제4호',
      region: '도시지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: detachedHouse('50', '150', '100'),
      facilityText: '4. 단독주택 (다가구주택을 제외한다.)',
      criteriaText:
        '․시설면적 50㎡ 초과 150㎡이하 : 1대\n․시설면적 150㎡ 초과 : 1대에 150㎡를 초과하는 100㎡당 1대를 더한 대수 [ 1+ {(시설면적-150㎡) / 100㎡} ]',
    },
    {
      key: '제5호',
      region: '도시지역',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '〔전용면적 70㎡ 이하〕\n- 세대 또는 가구·실당 1대 이상\n〔전용면적 80㎡ 이하〕\n- 전용면적 70㎡당 1대\n- 다만, 세대 또는 가구·실당 1.1대에 미달되는 경우에는 세대 또는 가구·실당 1.1대 이상\n〔전용면적 85㎡ 이하〕\n- 전용면적 64㎡당 1대\n- 다만, 세대 또는 가구·실당 1.3대에 미달되는 경우에는\n세대 또는 가구·실당 1.3대 이상\n〔전용면적 100㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 1.5대에 미달되는 경우에는\n세대 또는 가구·실당 1.5대 이상\n〔전용면적 120㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 1.9대에 미달되는 경우에는 세대 또는 가구·실당 1.9대 이상\n〔전용면적 140㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 2.2대에 미달되는 경우에는 세대 또는 가구·실당 2.2대 이상\n〔전용면적 140㎡ 초과〕\n- 전용면적 60㎡당 1대 이상\n- 다만, 세대 또는 가구·실당 2.4대에 미달되는 경우에는 세대 또는 가구·실당 2.4대 이상',
    },
    {
      key: '제6호',
      region: '도시지역',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '6. 도시형생활주택 원룸형 주택',
      criteriaText:
        '․전용면적 30㎡당 1대(준주거지역 또는 상업지역에서 건설하는 경우에는 60㎡당 1대) 이상',
    },
    {
      key: '제7호',
      region: '도시지역',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '․골프장 1홀당 10대\n․골프연습장 1타석당 1대\n․옥외수영장 정원 10명당 1대\n․관람장 정원 70명당 1대',
    },
    {
      key: '제8호',
      region: '도시지역',
      uses: ['수련시설', '공장', '발전시설', '창고시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText:
        '8. 수련시설, 공장(아파트형은 제외한다), 발전시설,,창고시설',
      criteriaText:
        '․시설면적 300㎡당 1대(단,「대기환경보전법」시행규칙 별표 14 제1호 사목에 따른 저탄시설의 옥내화 시설물은 시설면적 525㎡당 1대)',
    },
    {
      key: '제9호',
      region: '도시지역',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText:
        '9. 학생용 기숙사 (초등교육법 제2조 및 고등교육법 제2조에 따른 학교에 재학중인 학생)',
      criteriaText: '․시설면적 400㎡당 1대',
    },
    {
      key: '제10호',
      region: '도시지역',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText: '10. 그 밖의 건축물(가설건축물포함)',
      criteriaText: '․시설면적 250㎡당 1대',
    },
    {
      key: '제1호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '․시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: GENERAL_USES,
      excludedUses: [...GENERAL_EXCLUDED, '예식장'],
      formula: perSqm('150'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․시설면적 150㎡당 1대, 예식장은 80㎡당 1대',
    },
    {
      key: '제2호-2',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['예식장'],
      formula: perSqm('80'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국, 장례식장',
      criteriaText: '․시설면적 150㎡당 1대, 예식장은 80㎡당 1대',
    },
    {
      key: '제3호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('200'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」“별표 1” 제3호 바목 및 사목을 제외한다) 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '․시설면적 200㎡당 1대로 하되 숙박시설 및 제2종 근린생활시설 중 고시원은 100㎡당 1대',
    },
    {
      key: '제3호-2',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['숙박시설', '다중생활시설'],
      formula: perSqm('100'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법시행령」“별표 1” 제3호 바목 및 사목을 제외한다) 제2종 근린생활시설, 숙박시설',
      criteriaText:
        '․시설면적 200㎡당 1대로 하되 숙박시설 및 제2종 근린생활시설 중 고시원은 100㎡당 1대',
    },
    {
      key: '제4호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: MULTI_HOUSEHOLD,
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '4. 다가구주택, 공동주택(기숙사를 제외한다), 업무시설중 오피스텔',
      criteriaText:
        '〔전용면적 70㎡ 이하〕\n- 세대 또는 가구·실당 1대 이상\n〔전용면적 80㎡ 이하〕\n- 전용면적 70㎡당 1대\n- 다만, 세대 또는 가구·실당 1.1대에 미달되는 경우에는 세대 또는 가구·실당 1.1대 이상\n〔전용면적 85㎡ 이하〕\n- 전용면적 64㎡당 1대\n- 다만, 세대 또는 가구·실당 1.3대에 미달되는 경우에는\n세대 또는 가구·실당 1.3대 이상\n〔전용면적 100㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 1.5대에 미달되는 경우에는 세대 또는 가구·실당 1.5대 이상\n〔전용면적 120㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 1.9대에 미달되는 경우에는 세대 또는 가구·실당 1.9대 이상\n〔전용면적 140㎡ 이하〕\n- 전용면적 60㎡당 1대\n- 다만, 세대 또는 가구·실당 2.2대에 미달되는 경우에는 세대 또는 가구·실당 2.2대 이상\n〔전용면적 140㎡ 초과〕\n- 전용면적 60㎡당 1대 이상\n- 다만, 세대 또는 가구·실당 2.4대에 미달되는 경우에는 세대 또는 가구·실당 2.4대 이상',
    },
    {
      key: '제5호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '5. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '․ 골프장 1홀당 10대\n․ 골프연습장 1타석당 1대\n․ 옥외수영장 정원 10명당 1대\n․ 관람장 정원 70명당 1대',
    },
    {
      key: '제6호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText: '6. 수련시설, 공장(아파트형은 제외한다), 발전시설',
      criteriaText:
        '․ 시설면적 300㎡당 1대(단,「대기환경보전법」시행규칙 별표 14 제1호 사목에 따른 저탄시설의 옥내화 시설물은 시설면적 525㎡당 1대)',
    },
    {
      key: '제7호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['창고시설'],
      formula: perSqm('250'),
      facilityText: '7. 창고시설',
      criteriaText: '․ 시설면적 250㎡당 1대',
    },
    {
      key: '제8호',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['그 밖의 건축물'],
      formula: perSqm('250'),
      facilityText:
        '8. 그 밖의 건축물 (가설건축물포함) 농어가 및 단독주택은 제외한다.',
      criteriaText: '․ 시설면적 250㎡당 1대',
    },
    {
      key: '제8호-2',
      article: '제16조제2항, 별표 3',
      region: '관리지역',
      uses: ['단독주택'],
      excludedUses: ['다가구주택'],
      formula: EXEMPT,
      facilityText:
        '8. 그 밖의 건축물 (가설건축물포함) 농어가 및 단독주택은 제외한다.',
      criteriaText: '․ 시설면적 250㎡당 1대',
    },
  ],
})
