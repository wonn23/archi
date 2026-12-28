import {isAbolished} from '@/common/constants/revision-types'
import type {
  ProvisionChange,
  ProvisionRevision,
  ProvisionRevisionResult,
} from '@archi/types'

// 규칙이 가리키는 조문이 기준일에 시행 중인 버전에서도 그대로인지 판단한다.
// 결과를 저장하지 않고 조회할 때 계산한다. 저장해 두면 실제 조문과 어긋날 수 있다

/** 법령·조례의 버전 하나. 시행 중인지는 법제처의 현행·연혁이 아니라 시행일로 정한다. */
export interface ProvisionVersion {
  effectiveDate: string // YYYY-MM-DD
  promulgationDate: string // YYYY-MM-DD
  revisionType: string // 제개정구분명
}

export interface ComparableProvision {
  path: string
  text: string
  contentHash: string
  isDeleted: boolean
}

/** 시행일이 기준일 이전인 버전 가운데 가장 늦은 것. 시행일이 같으면 나중에 공포된 버전이다. 폐지일 수도 있다. 없으면 null */
export const latestEffectiveVersion = <T extends ProvisionVersion>(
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

/** 기준일에 시행 중인 버전. 폐지됐으면 그 앞 버전으로 돌아가지 않고 null이다 */
export const versionInForce = <T extends ProvisionVersion>(
  versions: readonly T[],
  referenceDate: string,
): T | null => {
  const latest = latestEffectiveVersion(versions, referenceDate)
  return latest && isAbolished(latest.revisionType) ? null : latest
}

/**
 * 규칙의 조문과 그 상위 행을 시행 중인 버전의 같은 path와 비교한다.
 * 호는 그대로인데 항의 단서가 바뀌면 뜻이 달라지므로 상위 행(항, 조)도 함께 본다.
 * 호가 "각 목의 경우 500퍼센트 이하"처럼 아래 행에 기대기도 하므로 하위 행(목)도 함께 본다. 새로 생긴 하위 행도 바뀐 것이다.
 * linked의 첫 행이 규칙의 조문이고 그 뒤가 상위 행이다. descendants는 규칙의 조문과 시행 중인 버전의 같은 조문의 하위 행이다.
 */
export const compareProvisions = (
  linked: readonly [ComparableProvision, ...ComparableProvision[]],
  current: ReadonlyMap<string, ComparableProvision>,
  descendants: {
    linked: readonly ComparableProvision[]
    current: readonly ComparableProvision[]
  } = {linked: [], current: []},
): {
  result: Exclude<ProvisionRevisionResult, '연결안됨' | '폐지됨'>
  changes: ProvisionChange[]
} => {
  const nextByPath = new Map([
    ...current,
    ...descendants.current.map((item) => [item.path, item] as const),
  ])
  const previous = [...linked, ...descendants.linked]
  const previousPaths = new Set(previous.map(({path}) => path))
  const changes = [
    ...previous.flatMap(({path, text, contentHash}) => {
      const next = nextByPath.get(path)
      return next?.contentHash === contentHash
        ? []
        : [{article: path, previousText: text, currentText: next?.text ?? null}]
    }),
    ...descendants.current
      .filter(({path}) => !previousPaths.has(path))
      .map(({path, text}) => ({
        article: path,
        previousText: null,
        currentText: text,
      })),
  ]
  const own = current.get(linked[0].path)
  if (!own || (own.isDeleted && !linked[0].isDeleted)) {
    return {result: '삭제됨', changes}
  }
  return {result: changes.length > 0 ? '변경됨' : '변경없음', changes}
}

/** 규칙에 연결한 조문이 없을 때의 개정 정보 */
export const NOT_LINKED: ProvisionRevision = {
  result: '연결안됨',
  effectiveFrom: null,
  sourceUrl: null,
  changes: [],
}
