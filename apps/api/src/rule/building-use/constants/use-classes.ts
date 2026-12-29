import {partsOf, USE_PARTS, type UsePart} from './use-parts'

/** 건축법 시행령 별표 1의 호 이름. 목을 나누지 않는 호는 USE_PARTS에 있다 */
const USE_CLASSES: Record<string, string> = {
  '1': '단독주택',
  '2': '공동주택',
  '3': '제1종 근린생활시설',
  '4': '제2종 근린생활시설',
  '5': '문화 및 집회시설',
  '6': '종교시설',
  '7': '판매시설',
  '9': '의료시설',
  '10': '교육연구시설',
  '12': '수련시설',
  '13': '운동시설',
  '14': '업무시설',
  '15': '숙박시설',
  '18': '창고시설',
  '19': '위험물 저장 및 처리 시설',
  '20': '자동차 관련 시설',
  '21': '동물 및 식물 관련 시설',
  '22': '자원순환 관련 시설',
}

/** 용도 코드의 이름. '4'는 호 이름, '4.러'처럼 여러 단위를 묶은 코드는 단위 이름을 모두 적는다. 모르면 null */
export const useCodeName = (code: string): string | null => {
  const name = USE_CLASSES[code]
  if (name) return name
  const parts = partsOf(code)
  return parts.length > 0
    ? parts.map((part: UsePart) => USE_PARTS[part]).join('·')
    : null
}
