import type {LawVersion} from '@/law/entities/law-version.entity'
import type {Law} from '@/law/entities/law.entity'
import {orderKey} from '@/law/utils/current-version'
import {withoutPassedVersions} from '@/law/utils/passed-versions'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import type {LegalChangeKind} from '@archi/types'
import {groupBy, sortBy} from 'lodash'

// 저장된 두 버전의 조문을 비교한다. NestJS에 의존하지 않는 순수 함수다

/** 한 버전의 한 자리에 있는 글 */
export interface PlacedText {
  /** law_version_provision.id. 원문 순서대로 커진다 */
  id: string
  provisionId: string
  path: string
  textId: string
  contentHash: string
}

/** 앞 버전과 달라진 자리 하나 */
export interface PlaceChange {
  path: string
  provisionId: string
  kind: LegalChangeKind
  previous: PlacedText | null
  /** 새 버전의 글. 삭제됐으면 'DELETED' 글이거나 null(자리 자체가 없음)이다 */
  next: PlacedText | null
}

export interface VersionPair<T> {
  previous: T
  next: T
}

type OrderedVersion = Pick<
  LawVersion,
  'lawId' | 'serialNo' | 'promulgationNo' | 'effectiveDate' | 'promulgatedDate'
> & {law: Pick<Law, 'kind' | 'officialId'>}

const isLive = (text: PlacedText | undefined): text is PlacedText =>
  text !== undefined && text.contentHash !== DELETED_HASH

/**
 * 자리마다 글의 행 번호를 견준다. 글이 같으면 두 버전이 같은 행을 쓰므로 번호가 다르면 바뀐 것이다.
 * 새 버전의 원문 순서로 두고, 자리가 없어진 조문은 뒤에 둔다. "삭제"라고만 적힌 자리는 없는 것으로 본다.
 */
export const diffVersions = (
  previous: readonly PlacedText[],
  next: readonly PlacedText[],
): PlaceChange[] => {
  const previousByPlace = new Map(
    previous.map((item) => [item.provisionId, item]),
  )
  const nextPlaces = new Set(next.map(({provisionId}) => provisionId))
  const inOrder = (items: readonly PlacedText[]) =>
    sortBy(items, ({id}) => Number(id))
  return [
    ...inOrder(next).flatMap((item): PlaceChange[] => {
      const {provisionId, path, textId} = item
      const old = previousByPlace.get(provisionId)
      const isUnchanged = old?.textId === textId
      const isStillAbsent = !isLive(old) && !isLive(item)
      if (isUnchanged || isStillAbsent) return []
      const kind = !isLive(old) ? '추가' : isLive(item) ? '수정' : '삭제'
      return [{path, provisionId, kind, previous: old ?? null, next: item}]
    }),
    ...inOrder(previous)
      .filter((item) => isLive(item) && !nextPlaces.has(item.provisionId))
      .map((item): PlaceChange => {
        const {path, provisionId} = item
        return {path, provisionId, kind: '삭제', previous: item, next: null}
      }),
  ]
}

/** 같은 법에서 시행 순서로 이웃한 두 버전. 지난 것으로 보기로 한 버전은 사이에 두지 않는다. */
export const adjacentVersions = <T extends OrderedVersion>(
  versions: readonly T[],
  today: string,
): VersionPair<T>[] =>
  Object.values(groupBy(versions, 'lawId')).flatMap((items) => {
    const ordered = sortBy(
      withoutPassedVersions(items[0]!.law, items, today),
      orderKey,
    )
    return ordered
      .slice(1)
      .map((next, index) => ({previous: ordered[index]!, next}))
  })
