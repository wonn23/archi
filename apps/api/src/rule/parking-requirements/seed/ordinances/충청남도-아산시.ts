import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_MANAGEMENT_ZONES,
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  MONASTERY_CONDITION,
  NEIGHBORHOOD_AND_LODGING,
  SEATED,
  detachedHouse,
  fromDecree,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 아산시 주차장 조례 제17조제1항, 별표 6. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '충청남도 아산시',
  title: '아산시 주차장 조례',
  serialNo: '2079413',
  promulgationNo: '2665',
  effectiveFrom: '2025-10-15',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2079413',
  article: '제17조제1항, 별표 6',
  managementZones: ALL_MANAGEMENT_ZONES,
  reviewConditions: [MONASTERY_CONDITION],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '- 시설면적 70㎡당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설 (정신병원·요양병원 및 격리병원은 제외한다), 장례식장, 운동시설(골프장·골프연습장 및 옥외수영장은 제외한다), 업무시설(외국공관 및 오피스텔은 제외한다), 방송통신시설 중 방송국',
      criteriaText: '- 시설면적 100㎡당 1대',
    },
    {
      key: '제3호',
      uses: NEIGHBORHOOD_AND_LODGING,
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '생활숙박시설'],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(건축법시행령 별표1 제3호 바목 및 사목을 제외한다)제2종 근린생활시설, 숙박시설(생활형 숙박시설 제외)',
      criteriaText: '- 시설면적 135㎡당 1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '다가구주택'],
      formula: detachedHouse('50', '135', '85'),
      facilityText: '4. 단독주택 (다중주택․다가구주택을 제외 한다)',
      criteriaText:
        '- 시설면적 50㎡ 초과 135㎡ 이하 : 1대\n- 시설면적 135㎡초과의 경우에는 1대에 135㎡\n초과 하는 85㎡당 1대를 더한 대수\n[1+{(시설면적-135㎡)/85㎡}]',
    },
    {
      key: '제5호',
      uses: ['도시형생활주택'],
      formula: BY_HOUSEHOLDS,
      facilityText: '5. 도시형 생활주택',
      criteriaText:
        '【원룸형 주택-「주택법 시행령」제10조제1항제 1호에 해당하는 주택】-「주택건설기준 등에 관한 규정」에 따라 산정된 주차대수의 1.5배',
    },
    {
      key: '제6호',
      uses: ['오피스텔', '다중주택', '다가구주택', '공동주택', '생활숙박시설'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '6. 다중주택, 다가구주택, 공동주택(기숙사를 제외한다) 업무시설 중 오피스텔, 숙박시설(생활형 숙박시설)',
      criteriaText:
        '【전용면적 60㎡ 이하】\n- 세대 또는 호실당 1.0대 이상\n【전용면적 60㎡ 초과 ∼ 85㎡ 이하】\n- 세대 또는 호실당 1.5대 이상\n【전용면적 85㎡ 초과】\n- 전용면적 63㎡당 1.0대 이상\n(다만, 세대 또는 호실당 1.7대 이상)',
    },
    {
      key: '제7호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '7. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '- 골프장 1홀당 10대\n- 골프연습장 1타석당 1대\n- 옥외수영장 정원 10명당 1대\n- 관람장 정원 70명당 1대',
    },
    {
      key: '제8호',
      uses: ['수련시설', '공장', '발전시설', '창고시설'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('300'),
      facilityText:
        '8. 수련시설, 공장(아파트형은 제외한다). 발전시설, 창고시설',
      criteriaText: '- 시설면적 300㎡당 1대(시설면적/300㎡)',
    },
    {
      key: '제9호',
      uses: ['학생용 기숙사'],
      formula: perSqm('400'),
      facilityText:
        '9. 학생용 기숙사 (초·중등교육법 제2조 및 고등교육법 제2조에 따른 학교에 재학 중인 학생)',
      criteriaText: '- 시설면적 400㎡당 1대(시설면적/400㎡)',
    },
    {
      key: '제10호',
      uses: ['그 밖의 건축물'],
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '10. 그 밖의 건축물 (가설건축물포함)',
      criteriaText:
        '- 시설면적 250㎡당 1대\n(단, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 아파트형공장에 해당되는 건축물은 시설면적 200㎡당 1대)',
    },
    {
      key: '제10호-2',
      uses: ['지식산업센터'],
      formula: perSqm('200'),
      facilityText: '10. 그 밖의 건축물 (가설건축물포함)',
      criteriaText:
        '- 시설면적 250㎡당 1대\n(단, 「산업집적활성화 및 공장설립에 관한 법률」에 따른 아파트형공장에 해당되는 건축물은 시설면적 200㎡당 1대)',
    },
    ...fromDecree('제17조제1항', {keys: ['비고 제1호']}),
  ],
})
