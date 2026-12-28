import {defineParkingStandard} from '@/rule/parking-requirements/seed/definition'
import {
  ALL_PUBLIC_NEIGHBORHOOD,
  BY_HOUSEHOLDS,
  BY_ROOMS,
  BY_SEATS,
  GENERAL_EXCLUDED,
  GENERAL_USES,
  INDUSTRIAL,
  MONASTERY_CONDITION,
  SEATED,
  detachedHouse,
  exemption,
  perSqm,
} from '@/rule/parking-requirements/seed/standard-parts'

/** 평택시 주차장 설치 및 관리 조례 제18조제4항, 별표 3. 2026-12-23 법제처 원문과 대조했다. */
export default defineParkingStandard({
  authorityLevel: '조례',
  jurisdiction: '경기도 평택시',
  title: '평택시 주차장 설치 및 관리 조례',
  serialNo: '2187021',
  promulgationNo: '2691',
  effectiveFrom: '2026-11-16',
  sourceUrl: 'https://www.law.go.kr/LSW/ordinInfoP.do?ordinSeq=2187021',
  article: '제18조제4항, 별표 3',
  managementZones: [],
  reviewConditions: [
    {
      uses: ['다중생활시설'],
      fromSqm: '500',
      note: '숙박시설인 다중생활시설은 호실당 1대입니다(별표 3 제2호). 호실 수를 확인해야 합니다.',
    },
    {
      uses: ['공장'],
      fromSqm: '100000',
      exceptUses: ['지식산업센터'],
      note: '10만㎡ 이상인 첨단업종 공장은 525㎡마다 1대입니다(별표 3 제7호 단서).',
    },
    MONASTERY_CONDITION,
  ],
  items: [
    {
      key: '제1호',
      uses: ['위락시설'],
      formula: perSqm('70'),
      facilityText: '1. 위락시설',
      criteriaText: '시설면적 70㎡ 당 1대',
    },
    {
      key: '제2호',
      uses: GENERAL_USES,
      excludedUses: GENERAL_EXCLUDED,
      formula: perSqm('100'),
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․ 골프연습장 및 옥외수영장은 제외한다),업무시설(외국공관 및 오피스텔은 제외한다),방송통신시설 중 방송국, 장례식장, 숙박시설(생활숙박시설 및 다중생활시설에 한한다)',
      criteriaText: '○ 시설면적 100㎡ 당 1대\n○ 숙박시설 : 호실당 1대',
    },
    {
      key: '제2호-2',
      uses: ['생활숙박시설'],
      formula: BY_ROOMS,
      facilityText:
        '2. 문화 및 집회시설(관람장은 제외한다), 종교시설, 판매시설, 운수시설, 의료시설(정신병원․요양병원 및 격리병원은 제외한다), 운동시설(골프장․ 골프연습장 및 옥외수영장은 제외한다),업무시설(외국공관 및 오피스텔은 제외한다),방송통신시설 중 방송국, 장례식장, 숙박시설(생활숙박시설 및 다중생활시설에 한한다)',
      criteriaText: '○ 시설면적 100㎡ 당 1대\n○ 숙박시설 : 호실당 1대',
    },
    {
      key: '제3호',
      region: '상업준주거지역',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설(생활숙박시설 및 다중생활시설을 제외한다)',
      criteriaText:
        '○ 상업지역, 준주거지역, 고시원, 숙박시설\n: 시설면적 135㎡당1대\n○ 기타지역 : 시설면적 150㎡당1대',
    },
    {
      key: '제3호-2',
      region: '상업준주거외지역',
      uses: ['제1종 근린생활시설', '제2종 근린생활시설'],
      excludedUses: [...ALL_PUBLIC_NEIGHBORHOOD, '다중생활시설'],
      formula: perSqm('150'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설(생활숙박시설 및 다중생활시설을 제외한다)',
      criteriaText:
        '○ 상업지역, 준주거지역, 고시원, 숙박시설\n: 시설면적 135㎡당1대\n○ 기타지역 : 시설면적 150㎡당1대',
    },
    {
      key: '제3호-3',
      uses: ['숙박시설', '다중생활시설'],
      excludedUses: ['생활숙박시설'],
      formula: perSqm('135'),
      facilityText:
        '3. 제1종 근린생활시설(「건축법 시행령」 별표 1 제3호바목 및 사목은 제외한다), 제2종 근린생활시설, 숙박시설(생활숙박시설 및 다중생활시설을 제외한다)',
      criteriaText:
        '○ 상업지역, 준주거지역, 고시원, 숙박시설\n: 시설면적 135㎡당1대\n○ 기타지역 : 시설면적 150㎡당1대',
    },
    {
      key: '제4호',
      uses: ['단독주택'],
      excludedUses: ['다중주택', '다가구주택'],
      formula: detachedHouse('50', '135', '87'),
      facilityText: '4. 단독주택(다중주택, 다가구주택 제외)',
      criteriaText:
        '○ 시설면적 50㎡ 초과 135㎡ 이하 : 1대\n○ 시설면적 135㎡ 초과 : 1대에 135㎡를 초과\n하는 87㎡당 1대를 더한 대수',
    },
    {
      key: '제5호',
      uses: ['오피스텔', '다가구주택', '다중주택', '공동주택'],
      excludedUses: ['기숙사'],
      formula: BY_HOUSEHOLDS,
      facilityText:
        '5. 다가구주택, 다중주택, 공동주택(일반기숙사 제외), 업무시설 중 오피스텔',
      criteriaText:
        '○「주택건설기준 등에 관한 규정」제27조제1항에 따라 산정된 주차대수 또는 세대(가구, 호실)당 1대 중 많은 대수\n[다만,「평택시 주택 조례」에 해당하는 공동주택은 세대(가구, 호실) 당 1.2대 중 많은 대수로 한다.]\n○「주택법 시행령」제10조제1항제1호에 따른 소형주택, 다중주택, 공동주택 중 임대형기숙사 : 세대(가구, 호실)당 0.9대[전용면적 30㎡ 미만인 경우 세대(가구, 호실)당 0.7대]',
    },
    {
      key: '제6호',
      uses: SEATED,
      formula: BY_SEATS,
      facilityText: '6. 골프장, 골프연습장, 옥외수영장, 관람장',
      criteriaText:
        '○ 골프장 : 1홀당 15대\n○ 골프연습장 : 1타석당 1.5대\n○ 옥외수영장 : 정원 12명당 1대\n○ 관람장 : 정원 70명당 1대',
    },
    {
      key: '제7호',
      uses: INDUSTRIAL,
      excludedUses: ['지식산업센터'],
      formula: perSqm('250'),
      facilityText: '7. 수련시설, 공장(지식산업센터 제외), 발전시설',
      criteriaText:
        '○ 시설면적 250㎡당 1대\n(다만, 10만 제곱미터 이상인 첨단업종공장은 525㎡마다 1대로 한다)',
    },
    {
      key: '제8호',
      uses: ['창고시설'],
      formula: perSqm('300'),
      facilityText: '8. 창고시설',
      criteriaText: '○ 시설면적 300㎡당 1대',
    },
    {
      key: '제9호',
      uses: ['지식산업센터'],
      formula: perSqm('150'),
      facilityText: '9. 기타 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대\n(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대로 한다)',
    },
    {
      key: '제9호-2',
      uses: ['그 밖의 건축물'],
      formula: perSqm('200'),
      facilityText: '9. 기타 건축물',
      criteriaText:
        '○ 시설면적 200㎡당 1대\n(다만, 「산업집적 활성화 및 공장설립에 관한 법률」에 따른 지식산업센터에 해당되는 건축물은 시설면적 150㎡마다 1대로 한다)',
    },
    exemption(
      '가. 제1종 근린생활시설 중 변전소ㆍ양수장ㆍ정수장ㆍ대피소ㆍ공중화장실, 그 밖에 이와 유사한 시설\n나. 종교시설 중 수도원ㆍ수녀원ㆍ제실(祭室) 및 사당\n다. 동물 및 식물 관련 시설(도축장 및 도계장은 제외한다)',
      '1. 시설물의 종류는 다른 법령에 특별한 규정이 없으면 「건축법 시행령」 별표 1에 따르되, 다음 각 목의 어느 하나에 해당하는 시설물을 건축하거나 설치하려는 경우에는 부설주차장을 설치하지 않을 수 있다.',
    ),
  ],
})
