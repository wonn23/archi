import {toSeoulDate} from '@/common/utils/seoul-today'
import {failureKind} from '@/common/http/fetch-json'
import {Law} from '@/law/entities/laws.entity'
import {LegalChange} from '@/legal-change/entities/legal-change.entity'
import {LegalSyncRun} from '@/legal-change/entities/legal-sync-run.entity'
import {
  adjacentVersions,
  diffVersions,
  type OrderedVersion,
} from '@/legal-change/utils/version-diff'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {LegalProvisionService} from '@/legal-provision/legal-provision.service'
import {LEGAL_PROVISION_LAWS} from '@/legal-provision/utils/legal-provision-laws'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import type {LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, IsNull, MoreThanOrEqual, Not, Repository} from 'typeorm'

/** 확인 작업 전체가 멈췄을 때 실패 목록에 적는 대상 이름 */
export const WHOLE_CHECK = '법령 개정 확인 전체'

// 서버와 명령이 동시에 확인하지 않게 하는 PostgreSQL 권고 잠금 번호. 프로세스가 죽으면 잠금도 풀린다
const LOCK_KEY = 20261224

interface CheckTarget {
  label: string
  run: () => Promise<unknown>
}

interface StoredVersion extends OrderedVersion {
  isLaw: boolean
  versionId: string
  contentFetchedAt: Date
}

/** 오류 종류만 남긴다. 원본 예외의 message에는 인증키가 든 URL이 있을 수 있다. */
const toReason = (error: unknown): string => {
  const {status} = (error ?? {}) as {status?: unknown}
  const {reason: name, code} = failureKind(error)
  const {reason} = (error ?? {}) as {reason?: unknown}
  const details = [reason, code, status].filter(
    (value) => typeof value === 'string' || typeof value === 'number',
  )
  return `${name ?? '알 수 없는 오류'}${details.length > 0 ? `(${details.join(', ')})` : ''}`
}

@Injectable()
export class LegalChangeCheckService {
  private readonly logger = new Logger(LegalChangeCheckService.name)

  constructor(
    private readonly provisionService: LegalProvisionService,
    @InjectRepository(LegalChange)
    private readonly changes: Repository<LegalChange>,
    @InjectRepository(LegalSyncRun)
    private readonly runs: Repository<LegalSyncRun>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(Law)
    private readonly laws: Repository<Law>,
    @InjectRepository(Ordinance)
    private readonly ordinances: Repository<Ordinance>,
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
  ) {}

  /** 법제처에서 새 버전을 찾아 저장하고 바뀐 조문을 기록한다. 앞선 실행이 끝나지 않았으면 null */
  async check(): Promise<LegalSyncRun | null> {
    const runner = this.runs.manager.connection.createQueryRunner()
    await runner.connect()
    const [{locked}] = (await runner.query(
      'SELECT pg_try_advisory_lock($1) AS locked',
      [LOCK_KEY],
    )) as [{locked: boolean}]
    if (!locked) {
      await runner.release()
      this.logger.warn('앞선 확인이 끝나지 않아 시작하지 않습니다')
      return null
    }
    return this.checkAll().finally(async () => {
      await runner.query('SELECT pg_advisory_unlock($1)', [LOCK_KEY])
      await runner.release()
    })
  }

  private async checkAll(): Promise<LegalSyncRun> {
    const isFirst = !(await this.runs.existsBy({finishedAt: Not(IsNull())}))
    const run = await this.runs.save(
      this.runs.create({startedAt: new Date(), finishedAt: null}),
    )
    const {startedAt} = run
    const failures: LegalCheckFailure[] = []
    const fail = (target: string) => (error: unknown) => {
      const reason = toReason(error)
      this.logger.warn(`${target} 확인 실패: ${reason}`)
      failures.push({target, reason})
      return null
    }

    const targets = await this.findTargets().catch(fail(WHOLE_CHECK))
    // 법제처 서버에 부담을 주지 않도록 하나씩 차례로 확인하고, 하나가 실패해도 나머지는 계속한다
    for (const {label, run: check} of targets ?? []) {
      await check().catch(fail(label))
    }
    const recorded = await this.recordChanges(isFirst ? startedAt : null).catch(
      fail(WHOLE_CHECK),
    )
    const newVersionCount = await this.countNewVersions(startedAt)
    const isCompleted = targets !== null && recorded !== null
    return this.runs.save({
      ...run,
      finishedAt: isCompleted ? new Date() : null,
      checkedCount: targets?.length ?? 0,
      newVersionCount,
      failures,
    })
  }

  // 대상 법령과, 규칙이 근거로 쓰는 조례. 조례는 이름이 아니라 자치법규ID로 구분한다
  private async findTargets(): Promise<CheckTarget[]> {
    const rules = await this.rules.find({
      select: {id: true, officialId: true, jurisdiction: true},
      where: {authorityLevel: '조례', officialId: Not(IsNull())},
      order: {id: 'ASC'},
    })
    const jurisdictionBySerialNo = new Map(
      rules.map(({officialId, jurisdiction}) => [officialId!, jurisdiction]),
    )
    const serialNos = [...jurisdictionBySerialNo.keys()]
    const saved = await this.ordinances.find({
      where: {
        ordinanceSerialNo: In(serialNos),
        contentFetchedAt: Not(IsNull()),
      },
      order: {id: 'ASC'},
    })
    const savedSerialNos = new Set(
      saved.map(({ordinanceSerialNo}) => ordinanceSerialNo),
    )
    const byOrdinanceId = new Map(saved.map((item) => [item.ordinanceId, item]))
    return [
      ...LEGAL_PROVISION_LAWS.map((name) => ({
        label: name,
        run: () => this.provisionService.syncLaw(name),
      })),
      ...[...byOrdinanceId.values()].map((ordinance) => {
        const {ordinanceId, name, localGovernmentName} = ordinance
        return {
          label: `${name}(${localGovernmentName})`,
          run: () =>
            this.provisionService.syncNewOrdinanceVersions(ordinanceId),
        }
      }),
      // 규칙만 있고 본문을 아직 저장하지 않은 조례
      ...serialNos
        .filter((serialNo) => !savedSerialNos.has(serialNo))
        .map((serialNo) => ({
          label: `${jurisdictionBySerialNo.get(serialNo)} 조례(일련번호 ${serialNo})`,
          run: () => this.provisionService.syncOrdinance(serialNo),
        })),
    ]
  }

  /**
   * 시행일이 이웃한 두 버전의 차이를 기록한다. 저장된 버전 전체를 보므로 지난 실행이 중간에 멈췄어도 이어서 기록한다.
   * 두 버전 사이에 새 버전이 끼면 그다음 버전의 앞 버전이 달라지므로 다시 비교한다.
   * firstRunStartedAt이 있으면 처음 확인하는 것이라, 그 전에 저장된 버전은 이미 알린 것으로 적는다.
   */
  private async recordChanges(firstRunStartedAt: Date | null): Promise<number> {
    const [versions, recorded] = await Promise.all([
      this.findStoredVersions(),
      this.changes.find(),
    ])
    const recordedByVersion = new Map(
      recorded.map((change) => [
        change.lawVersionId
          ? `법령|${change.lawVersionId}`
          : `조례|${change.ordinanceVersionId}`,
        change,
      ]),
    )
    let count = 0
    for (const {previous, next} of adjacentVersions(versions)) {
      const existing = recordedByVersion.get(next.id)
      const {isLaw, versionId, effectiveDate, contentFetchedAt} = next
      const existingPreviousId =
        existing?.previousLawVersionId ?? existing?.previousOrdinanceVersionId
      if (existing && existingPreviousId === previous.versionId) continue
      const [before, after] = await Promise.all([
        this.findProvisions(previous),
        this.findProvisions(next),
      ])
      const now = new Date()
      const isKnown =
        firstRunStartedAt !== null && contentFetchedAt < firstRunStartedAt
      await this.changes.save({
        ...existing,
        previousLawVersionId: isLaw ? previous.versionId : null,
        lawVersionId: isLaw ? versionId : null,
        previousOrdinanceVersionId: isLaw ? null : previous.versionId,
        ordinanceVersionId: isLaw ? null : versionId,
        effectiveDate,
        changes: diffVersions(before, after),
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

  private async findStoredVersions(): Promise<StoredVersion[]> {
    const where = {contentFetchedAt: Not(IsNull())}
    const [laws, ordinances] = await Promise.all([
      this.laws.findBy(where),
      this.ordinances.findBy(where),
    ])
    const toStored = (
      version: Law | Ordinance,
      kind: '법령' | '조례',
      documentId: string,
    ): StoredVersion => {
      const {id, effectiveDate, promulgationDate, contentFetchedAt} = version
      return {
        id: `${kind}|${id}`,
        documentKey: `${kind}|${documentId}`,
        effectiveDate,
        promulgationDate,
        isLaw: kind === '법령',
        versionId: id,
        contentFetchedAt: contentFetchedAt!,
      }
    }
    return [
      ...laws.map((law) => toStored(law, '법령', law.lawId)),
      ...ordinances.map((item) => toStored(item, '조례', item.ordinanceId)),
    ]
  }

  private findProvisions({isLaw, versionId}: StoredVersion) {
    return this.provisions.find({
      select: {
        id: true,
        path: true,
        contentHash: true,
        isDeleted: true,
        sortOrder: true,
      },
      where: isLaw
        ? {lawVersionId: versionId}
        : {ordinanceVersionId: versionId},
    })
  }

  private async countNewVersions(startedAt: Date): Promise<number> {
    const where = {contentFetchedAt: MoreThanOrEqual(startedAt)}
    const counts = await Promise.all([
      this.laws.countBy(where),
      this.ordinances.countBy(where),
    ])
    return counts[0] + counts[1]
  }
}
