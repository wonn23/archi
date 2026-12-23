import type {ProvisionChange, ProvisionRevisionResult} from '@archi/types'

// 규칙이 가리키는 조문이 기준일에 시행 중인 버전에서도 그대로인지 판단한다.
// 결과를 저장하지 않고 조회할 때 계산한다. 저장해 두면 실제 조문과 어긋날 수 있다

/** 본문이 저장된 버전. 시행 중인지는 법제처의 현행·연혁이 아니라 시행일로 정한다. */
export interface ProvisionVersion {
  id: string
  effectiveDate: string // YYYY-MM-DD
  promulgationDate: string // YYYY-MM-DD
}

export interface ComparableProvision {
  path: string
  text: string
  contentHash: string
  isDeleted: boolean
}

/** 기준일에 시행 중인 버전. 시행일이 같으면 나중에 공포된 버전이다. 없으면 null */
export const versionInForce = <T extends ProvisionVersion>(
  versions: readonly T[],
  referenceDate: string,
): T | null =>
  versions
    .filter(({effectiveDate}) => effectiveDate <= referenceDate)
    .reduce<T | null>((latest, version) => {
      if (!latest) return version
      const key = ({effectiveDate, promulgationDate}: T) =>
        `${effectiveDate}|${promulgationDate}`
      return key(version) > key(latest) ? version : latest
    }, null)

/**
 * 규칙의 조문과 그 상위 행을 시행 중인 버전의 같은 path와 비교한다.
 * 호는 그대로인데 항의 단서가 바뀌면 뜻이 달라지므로 상위 행(항, 조)도 함께 본다.
 * linked의 첫 행이 규칙의 조문이고 그 뒤가 상위 행이다.
 */
export const compareProvisions = (
  linked: readonly [ComparableProvision, ...ComparableProvision[]],
  current: ReadonlyMap<string, ComparableProvision>,
): {
  result: Exclude<ProvisionRevisionResult, '연결안됨'>
  changes: ProvisionChange[]
} => {
  const changes = linked.flatMap(({path, text, contentHash}) => {
    const next = current.get(path)
    return next?.contentHash === contentHash
      ? []
      : [{article: path, previousText: text, currentText: next?.text ?? null}]
  })
  const own = current.get(linked[0].path)
  if (!own || (own.isDeleted && !linked[0].isDeleted)) {
    return {result: '삭제됨', changes}
  }
  return {result: changes.length > 0 ? '변경됨' : '변경없음', changes}
}
