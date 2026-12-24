import {ABOLITION_TYPES} from '@/common/constants/revision-types'
import {toErrorReason} from '@/common/utils/error-reason'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {LegalChangeRecordService} from '@/legal/change/legal-change-record.service'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LEGAL_PROVISION_LAWS} from '@/legal/sync/utils/legal-provision-laws'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import type {LegalCheckFailure} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, IsNull, MoreThanOrEqual, Not, Repository} from 'typeorm'
import {LegalSyncService} from './legal-sync.service'

/** 확인 작업 전체가 멈췄을 때 실패 목록에 적는 대상 이름 */
export const WHOLE_CHECK = '법령 개정 확인 전체'

// 서버와 명령이 동시에 확인하지 않게 하는 PostgreSQL 권고 잠금 번호. 프로세스가 죽으면 잠금도 풀린다
const LOCK_KEY = 20261224

interface CheckTarget {
  label: string
  run: () => Promise<unknown>
}

@Injectable()
export class LegalChangeCheckService {
  private readonly logger = new Logger(LegalChangeCheckService.name)

  constructor(
    private readonly syncService: LegalSyncService,
    private readonly recordService: LegalChangeRecordService,
    @InjectRepository(LegalSyncRun)
    private readonly runs: Repository<LegalSyncRun>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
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
      const reason = toErrorReason(error)
      this.logger.warn(`${target} 확인 실패: ${reason}`)
      failures.push({target, reason})
      return null
    }

    const targets = await this.findTargets().catch(fail(WHOLE_CHECK))
    // 법제처 서버에 부담을 주지 않도록 하나씩 차례로 확인하고, 하나가 실패해도 나머지는 계속한다
    for (const {label, run: check} of targets ?? []) {
      await check().catch(fail(label))
    }
    const recorded = await this.recordService
      .record(isFirst ? startedAt : null)
      .catch(fail(WHOLE_CHECK))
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
    const saved = await this.documents.find({
      where: {
        kind: '자치법규',
        serialNo: In(serialNos),
        contentFetchedAt: Not(IsNull()),
      },
      order: {id: 'ASC'},
    })
    const savedSerialNos = new Set(saved.map(({serialNo}) => serialNo))
    const bySourceId = new Map(saved.map((item) => [item.sourceId, item]))
    return [
      ...LEGAL_PROVISION_LAWS.map((name) => ({
        label: name,
        run: () => this.syncService.syncLaw(name),
      })),
      ...[...bySourceId.values()].map(({sourceId, name, localGovernment}) => ({
        label: `${name}(${localGovernment})`,
        run: () => this.syncService.syncNewOrdinanceVersions(sourceId),
      })),
      // 규칙만 있고 본문을 아직 저장하지 않은 조례
      ...serialNos
        .filter((serialNo) => !savedSerialNos.has(serialNo))
        .map((serialNo) => ({
          label: `${jurisdictionBySerialNo.get(serialNo)} 조례(일련번호 ${serialNo})`,
          run: () => this.syncService.syncOrdinance(serialNo),
        })),
    ]
  }

  private countNewVersions(startedAt: Date): Promise<number> {
    return this.documents.countBy([
      {contentFetchedAt: MoreThanOrEqual(startedAt)},
      {
        revisionType: In(ABOLITION_TYPES),
        createdAt: MoreThanOrEqual(startedAt),
      },
    ])
  }
}
