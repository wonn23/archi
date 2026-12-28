import type {ProvisionRevision} from '@archi/types'

/** 규칙에 연결한 조문이 없을 때의 개정 정보 */
export const NOT_LINKED: ProvisionRevision = {
  result: '연결안됨',
  effectiveFrom: null,
  sourceUrl: null,
  changes: [],
}
