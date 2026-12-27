import type {LegalChangeKind} from '@archi/types'
import {sortBy} from 'lodash'

// 저장된 두 버전의 조문을 비교한다. NestJS에 의존하지 않는 순수 함수다

export interface DiffableProvision {
  id: string
  path: string
  contentHash: string
  isDeleted: boolean
  sortOrder: number
}

/** 바뀐 조문 하나. legal_change.changes에 저장한다. */
export interface VersionChange {
  path: string
  kind: LegalChangeKind
  previousProvisionId: string | null
  provisionId: string | null
}

export interface OrderedVersion {
  id: string
  /** 같은 법령·조례의 모든 버전이 공유하는 값 */
  documentKey: string
  effectiveDate: string // YYYY-MM-DD
  promulgationDate: string // YYYY-MM-DD
}

/**
 * path가 같은 조문을 contentHash로 비교한다. 새 버전의 원문 순서로 두고, 없어진 조문은 뒤에 둔다.
 * "제8조 삭제"처럼 글만 남기고 삭제된 조문도 삭제로 본다. 조례 별표는 글이 비어 해시가 늘 같으므로 삭제했는지를 따로 견준다.
 */
export const diffVersions = (
  previous: readonly DiffableProvision[],
  next: readonly DiffableProvision[],
): VersionChange[] => {
  const previousByPath = new Map(previous.map((item) => [item.path, item]))
  const nextPaths = new Set(next.map(({path}) => path))
  return [
    ...sortBy(next, 'sortOrder').flatMap((item): VersionChange[] => {
      const {id, path, contentHash, isDeleted} = item
      const old = previousByPath.get(path)
      if (old?.contentHash === contentHash && old.isDeleted === isDeleted) {
        return []
      }
      const kind = !old ? '추가' : isDeleted && !old.isDeleted ? '삭제' : '수정'
      return [
        {path, kind, previousProvisionId: old?.id ?? null, provisionId: id},
      ]
    }),
    ...sortBy(previous, 'sortOrder')
      .filter(({path}) => !nextPaths.has(path))
      .map(({id, path}): VersionChange => ({
        path,
        kind: '삭제',
        previousProvisionId: id,
        provisionId: null,
      })),
  ]
}

/** 같은 법령·조례에서 시행일 순서로 이웃한 두 버전. 시행일이 같으면 먼저 공포된 것이 앞이다. */
export const adjacentVersions = <T extends OrderedVersion>(
  versions: readonly T[],
): {previous: T; next: T}[] => {
  const ordered = sortBy(versions, [
    'documentKey',
    'effectiveDate',
    'promulgationDate',
  ])
  return ordered.flatMap((next, index) => {
    const previous = ordered[index - 1]
    return previous?.documentKey === next.documentKey ? [{previous, next}] : []
  })
}
