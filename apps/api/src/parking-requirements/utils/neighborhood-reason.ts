import Decimal from 'decimal.js'
import type {UsePath} from '@/common/utils/building-uses'

/**
 * 별표 1이 작은 면적을 근린생활시설로 나누는 업무·판매시설.
 * 이름과 면적만으로는 어느 쪽인지 정할 수 없다(별표 1 제3호·제4호, 제7호다목, 제14호가목·나목).
 */
const NEIGHBORHOOD_BELOW_SQM = new Map([
  ['공공업무시설', 1000],
  ['일반업무시설', 500],
  ['상점', 1000],
])

/** 고른 용도가 이 면적에서는 근린생활시설일 수 있으면 그 사유. 아니면 null */
export const neighborhoodReason = (
  [use]: UsePath,
  areaSqm: string,
): string | null => {
  const below = NEIGHBORHOOD_BELOW_SQM.get(use ?? '')
  return below !== undefined && new Decimal(areaSqm).lt(below)
    ? `${below}㎡ 미만인 ${use}은 건축법 시행령 별표 1에서 근린생활시설로 분류될 수 있습니다. 분류에 따라 설치기준이 달라지므로 확인해야 합니다.`
    : null
}
