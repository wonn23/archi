import type {Law} from '@/law/entities/law.entity'
import type {LawVersion} from '@/law/entities/law-version.entity'

type LawKey = Pick<Law, 'kind' | 'officialId'>
type VersionKey = Pick<LawVersion, 'promulgationNo' | 'effectiveDate'>

/**
 * 시행일은 더 늦지만 지난 버전으로 보기로 한 버전. 먼저 공포된 개정본이 나중에 시행되면 시행일만으로는 그것이 현행이 되는데,
 * 어느 쪽을 쓸지 사람이 정한 것만 넣는다. 시행일은 고치지 않고 현행을 고를 때만 뺀다.
 */
const PASSED_VERSIONS = [
  {
    // 김천시 건축 조례: 제1692호(2025-12-26 공포·시행)를 시행 중인 것으로 쓴다(2026-12-28 사용자 결정).
    // 제1673호(2025-11-13 공포, 2026-01-01 시행)의 글에는 제1692호의 별표 개정이 들어 있지 않다.
    kind: '자치법규',
    officialId: '2041406',
    promulgationNo: '1673',
    replacedBy: '1692',
  },
  {
    // 예산군 군계획 조례: 제3188호(2026-12-15 공포·시행)를 계속 쓴다(2026-12-29 사용자 결정).
    // 제3168호(2026-11-12 공포, 2026-12-31 시행)의 글에는 제3188호가 제45조와 제52조에 넣은 개정이 들어 있지 않다.
    kind: '자치법규',
    officialId: '2096657',
    promulgationNo: '3168',
    replacedBy: '3188',
  },
]

/**
 * 한 법의 버전에서 지난 것으로 보기로 한 버전을 뺀다. 대신 쓸 버전이 기준일에 시행돼 있을 때만 뺀다.
 * 그 뒤의 새 개정은 빼지 않으므로 시행되면 그것이 현행이 된다.
 */
export const withoutPassedVersions = <T extends VersionKey>(
  law: LawKey,
  versions: readonly T[],
  referenceDate: string,
): T[] => {
  const passed = PASSED_VERSIONS.filter(({kind, officialId, replacedBy}) => {
    const isSameLaw = law.kind === kind && law.officialId === officialId
    return (
      isSameLaw &&
      versions.some(
        ({promulgationNo, effectiveDate}) =>
          promulgationNo === replacedBy && effectiveDate <= referenceDate,
      )
    )
  }).map(({promulgationNo}) => promulgationNo)
  return versions.filter(({promulgationNo}) => !passed.includes(promulgationNo))
}
