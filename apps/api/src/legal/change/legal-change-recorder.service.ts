import {ABOLITION_TYPES, isAbolished} from '@/common/constants/revision-types'
import {toSeoulDate} from '@/common/utils/seoul-today'
import {LegalChange} from '@/legal/change/entities/legal-change.entity'
import {
  adjacentVersions,
  diffVersions,
  type OrderedVersion,
} from '@/legal/change/utils/version-diff'
import {
  LegalDocument,
  type LegalDocumentKind,
} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {COMPARED_KINDS} from '@/legal/document/utils/provision'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, IsNull, Not, Repository} from 'typeorm'

interface StoredVersion extends OrderedVersion {
  kind: LegalDocumentKind
  isAbolished: boolean
  /** 본문을 저장한 일시. 폐지는 본문이 없어 행을 저장한 일시 */
  storedAt: Date
  /** 목록에서 찾아 행을 넣은 일시. 한 번에 찾은 버전은 모두 같다 */
  createdAt: Date
}

// 더 늦게 공포된 버전이 먼저 저장돼 있었으면 뒤늦게 채운 것이다
const isBackfilled = (
  version: StoredVersion,
  versions: readonly StoredVersion[],
): boolean =>
  versions.some(
    ({documentKey, promulgationDate, createdAt}) =>
      documentKey === version.documentKey &&
      promulgationDate > version.promulgationDate &&
      createdAt < version.createdAt,
  )

// 저장 목록에 법령을 더해 처음 받을 때 함께 있던 버전이다. 그 뒤에 나온 개정이 아니다.
// 조례는 규칙이 가리키는 버전보다 새 버전이 있으면 규칙을 다시 확인해야 하므로 처음 받은 것도 알린다
const isFirstCollected = (
  version: StoredVersion,
  versions: readonly StoredVersion[],
): boolean =>
  version.kind === '법령' &&
  versions.every(
    ({documentKey, createdAt}) =>
      documentKey !== version.documentKey || createdAt >= version.createdAt,
  )

/** 저장된 버전끼리 비교해 바뀐 조문을 기록한다. 법제처를 부르지 않는다. */
@Injectable()
export class LegalChangeRecorderService {
  constructor(
    @InjectRepository(LegalChange)
    private readonly changes: Repository<LegalChange>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
  ) {}

  /**
   * 시행일이 이웃한 두 버전의 차이를 기록한다. 저장된 버전 전체를 보므로 지난 실행이 중간에 멈췄어도 이어서 기록한다.
   * 두 버전 사이에 새 버전이 끼면 그다음 버전의 앞 버전이 달라지므로 다시 비교한다.
   * 법제처가 시행일을 고쳤으면 기록의 시행일도 고친다. 새 시행일이 아직 오지 않았으면 그날 다시 알린다.
   * 이미 있던 버전의 앞에 뒤늦게 채워 넣은 지난 개정도 알린 것으로 적는다. 새 소식이 아닌데 한꺼번에 알리지 않기 위함이다.
   * 저장 목록에 새로 더한 법령의 처음 받은 버전들도 알린 것으로 적는다. 시행 전이면 시행일에는 알린다.
   * firstRunStartedAt이 있으면 처음 확인하는 것이라, 그 전에 저장된 버전은 이미 알린 것으로 적는다.
   */
  async record(firstRunStartedAt: Date | null): Promise<number> {
    const [versions, recorded] = await Promise.all([
      this.findStoredVersions(),
      this.changes.find(),
    ])
    const recordedByVersion = new Map(
      recorded.map((change) => [change.documentId, change]),
    )
    let count = 0
    for (const {previous, next} of adjacentVersions(versions)) {
      const existing = recordedByVersion.get(next.id)
      const {id, effectiveDate, storedAt} = next
      const isMoved = !!existing && existing.effectiveDate !== effectiveDate
      if (existing?.previousDocumentId === previous.id && !isMoved) continue
      const [before, after] = await Promise.all([
        this.findProvisions(previous.id),
        this.findProvisions(id),
      ])
      const now = new Date()
      const isKnown =
        (firstRunStartedAt !== null && storedAt < firstRunStartedAt) ||
        next.createdAt < previous.createdAt ||
        isBackfilled(next, versions) ||
        isFirstCollected(next, versions)
      await this.changes.save({
        ...existing,
        previousDocumentId: previous.id,
        documentId: id,
        effectiveDate,
        // 폐지는 조문이 바뀐 것이 아니다. 폐지인지는 새 버전의 제개정구분으로 안다
        changes: next.isAbolished ? [] : diffVersions(before, after),
        ...(isMoved &&
          effectiveDate > toSeoulDate(now) && {effectiveNotifiedAt: null}),
        ...(!existing &&
          isKnown && {
            notifiedAt: now,
            effectiveNotifiedAt: effectiveDate <= toSeoulDate(now) ? now : null,
          }),
      })
      count++
    }
    return count
  }

  // 본문을 저장한 버전과 폐지
  private async findStoredVersions(): Promise<StoredVersion[]> {
    const documents = await this.documents.findBy([
      {contentFetchedAt: Not(IsNull())},
      {revisionType: In(ABOLITION_TYPES)},
    ])
    return documents.map((document) => {
      const {id, kind, sourceId, effectiveDate, promulgationDate, createdAt} =
        document
      return {
        id,
        kind,
        documentKey: `${kind}|${sourceId}`,
        effectiveDate,
        promulgationDate,
        isAbolished: isAbolished(document.revisionType),
        storedAt: document.contentFetchedAt ?? createdAt,
        createdAt,
      }
    })
  }

  private findProvisions(documentId: string) {
    return this.provisions.find({
      select: {
        id: true,
        path: true,
        contentHash: true,
        isDeleted: true,
        sortOrder: true,
      },
      where: {documentId, kind: In(COMPARED_KINDS)},
    })
  }
}
