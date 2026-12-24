import {
  type ProvisionVersion,
  versionInForce,
} from '@/legal/document/utils/provision-revision'

/**
 * 저장한 버전의 시행 상태. 법제처의 현행연혁코드로는 시행예정, 현행(시행중), 연혁(시행종료)에 해당한다.
 * 법제처 코드를 옮긴 값이 아니라 시행일로 계산한 값이다. 자치법규는 법제처가 이 코드를 주지 않는다.
 */
export type EnforcementStatus = '시행예정' | '시행중' | '시행종료'

// 법제처가 시행일을 모르는 옛 버전에 주는 시행일자. 앞으로 시행될 버전이 아니다
const UNKNOWN_EFFECTIVE_DATE = '9999-12-31'

/** 한 법령·자치법규의 저장된 버전들이 today에 어떤 상태인지. versions와 같은 순서다. 폐지된 버전은 폐지일부터 시행종료다 */
export const toEnforcementStatuses = (
  versions: readonly ProvisionVersion[],
  today: string,
): EnforcementStatus[] => {
  const inForce = versionInForce(versions, today)
  return versions.map((version) => {
    const {effectiveDate} = version
    if (effectiveDate === UNKNOWN_EFFECTIVE_DATE) return '시행종료'
    if (effectiveDate > today) return '시행예정'
    return version === inForce ? '시행중' : '시행종료'
  })
}
