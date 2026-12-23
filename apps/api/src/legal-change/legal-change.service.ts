import {isAbolished} from '@/common/constants/revision-types'
import {lawSourceUrl, ordinanceSourceUrl} from '@/common/utils/law-source-url'
import {seoulToday} from '@/common/utils/seoul-today'
import {Law} from '@/law/entities/laws.entity'
import {LegalChange} from '@/legal-change/entities/legal-change.entity'
import {LegalSyncRun} from '@/legal-change/entities/legal-sync-run.entity'
import {toTopArticles} from '@/legal-change/utils/top-articles'
import {LegalProvision} from '@/legal-provision/entities/legal-provision.entity'
import {ProvisionRevisionService} from '@/legal-provision/provision-revision.service'
import {Ordinance} from '@/ordinance/entities/ordinance.entity'
import {RegulationLimitRule} from '@/regulation-limits/entities/regulation-limit-rule.entity'
import {trimDecimal, USABLE_STATUSES} from '@/regulation-limits/utils/rules'
import type {
  LegalChange as LegalChangeItem,
  LegalChangeDetail,
  LegalChangeRule,
  LegalChanges,
  LegalCheck,
  ProvisionRevision,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {orderBy, uniq} from 'lodash'
import {In, IsNull, Not, Repository} from 'typeorm'

/** 개정된 문서. 법령과 조례는 표가 달라 한 모양으로 맞춘다. */
interface ChangedDocument {
  /** 같은 법령·조례의 모든 버전이 공유하는 값 */
  key: string
  name: string
  localGovernmentName: string | null
  previousEffectiveFrom: string
  sourceUrl: string
  isAbolished: boolean
}

const lawKey = ({lawId}: Law) => `법령|${lawId}`
const ordinanceKey = ({ordinanceId}: Ordinance) => `조례|${ordinanceId}`

const toDocument = (change: LegalChange): ChangedDocument => {
  const {lawVersion, previousLawVersion} = change
  if (lawVersion) {
    const {name, lawSerialNo, effectiveDate} = lawVersion
    return {
      key: lawKey(lawVersion),
      name,
      localGovernmentName: null,
      previousEffectiveFrom: previousLawVersion!.effectiveDate,
      sourceUrl: lawSourceUrl(lawSerialNo, effectiveDate.replaceAll('-', '')),
      isAbolished: isAbolished(lawVersion.revisionType),
    }
  }
  const ordinance = change.ordinanceVersion!
  const {name, localGovernmentName, ordinanceSerialNo} = ordinance
  return {
    key: ordinanceKey(ordinance),
    name,
    localGovernmentName,
    previousEffectiveFrom: change.previousOrdinanceVersion!.effectiveDate,
    sourceUrl: ordinanceSourceUrl(ordinanceSerialNo),
    isAbolished: isAbolished(ordinance.revisionType),
  }
}

const toChangeRule = (
  rule: RegulationLimitRule,
  result: LegalChangeRule['result'],
  changedArticles: string[],
): LegalChangeRule => {
  const {id, jurisdiction, metric, zoningDistrict, maxPercent} = rule
  return {
    ruleId: id,
    jurisdiction,
    metric,
    zoningDistrict,
    maxPercent: trimDecimal(maxPercent),
    sourceArticle: rule.sourceArticle,
    result,
    changedArticles,
  }
}

@Injectable()
export class LegalChangeService {
  constructor(
    private readonly revisionService: ProvisionRevisionService,
    @InjectRepository(LegalChange)
    private readonly changes: Repository<LegalChange>,
    @InjectRepository(LegalSyncRun)
    private readonly runs: Repository<LegalSyncRun>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(Ordinance)
    private readonly ordinances: Repository<Ordinance>,
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
  ) {}

  async getLegalChanges(): Promise<LegalChanges> {
    const [lastCheck, lastFinished, lastSent, changes] = await Promise.all([
      this.findLastCheck(),
      this.runs.findOne({
        where: {finishedAt: Not(IsNull())},
        order: {id: 'DESC'},
      }),
      this.runs.findOne({
        where: {slackResult: In(['전송함', '전송실패'])},
        order: {id: 'DESC'},
      }),
      this.findChanges(),
    ])
    return {
      lastCheck,
      lastFinishedAt: lastFinished?.finishedAt?.toISOString() ?? null,
      slackFailure: lastSent?.slackError ?? null,
      reviewRuleCount: uniq(
        changes.flatMap(({rules}) => rules.map(({ruleId}) => ruleId)),
      ).length,
      changes: orderBy(
        changes,
        [
          ({rules}) => rules.length > 0,
          ({unlinkedRuleCount}) => unlinkedRuleCount > 0,
          'effectiveFrom',
        ],
        ['desc', 'desc', 'desc'],
      ),
    }
  }

  /** 개정 하나의 옛 조문과 새 조문. 전부개정이면 수백 건이라 목록에는 넣지 않고 따로 준다. */
  async getDetail(id: string): Promise<LegalChangeDetail> {
    const {changes} = await this.changes
      .findOneBy({id})
      .then(NotFound.makeAssert('개정 기록을 찾을 수 없습니다'))
    const provisions = await this.provisions.find({
      select: {id: true, text: true},
      where: {
        id: In(
          changes.flatMap(({previousProvisionId, provisionId}) =>
            [previousProvisionId, provisionId].filter((item) => item !== null),
          ),
        ),
      },
    })
    const textById = new Map(provisions.map(({id, text}) => [id, text]))
    const textOf = (provisionId: string | null) =>
      provisionId === null ? null : (textById.get(provisionId) ?? null)
    return {
      id,
      articles: changes.map(
        ({path, kind, previousProvisionId, provisionId}) => ({
          article: path,
          kind,
          previousText: textOf(previousProvisionId),
          currentText: textOf(provisionId),
        }),
      ),
    }
  }

  // 지금 확인하는 중인 실행은 결과가 없으므로 건너뛴다
  private async findLastCheck(): Promise<LegalCheck | null> {
    const runs = await this.runs.find({order: {id: 'DESC'}, take: 2})
    const run = runs.find(
      ({finishedAt, failures}) => finishedAt !== null || failures.length > 0,
    )
    if (!run) return null
    const {startedAt, finishedAt, checkedCount, newVersionCount, failures} = run
    return {
      startedAt: startedAt.toISOString(),
      finishedAt: finishedAt?.toISOString() ?? null,
      checkedCount,
      newVersionCount,
      failures,
    }
  }

  private async findChanges(): Promise<LegalChangeItem[]> {
    const today = seoulToday()
    const changes = await this.changes.find({
      relations: {
        lawVersion: true,
        previousLawVersion: true,
        ordinanceVersion: true,
        previousOrdinanceVersion: true,
      },
    })
    const documents = new Map(
      changes.map((change) => [change.id, toDocument(change)]),
    )
    const rulesByDocument = await this.findRules(changes)
    const revisionsByDate = await this.findRevisions(
      changes,
      documents,
      rulesByDocument,
    )
    return changes.map((change) => {
      const {id, effectiveDate, detectedAt} = change
      const document = documents.get(id)!
      const {key, name, localGovernmentName, previousEffectiveFrom, sourceUrl} =
        document
      const rules = this.activeRules(rulesByDocument.get(key), effectiveDate)
      return {
        id,
        documentName: name,
        localGovernmentName,
        previousEffectiveFrom,
        effectiveFrom: effectiveDate,
        isUpcoming: effectiveDate > today,
        isAbolished: document.isAbolished,
        sourceUrl,
        detectedAt: detectedAt.toISOString(),
        articles: toTopArticles(change.changes),
        // 폐지되면 조문과 연결됐는지와 관계없이 그 조례의 규칙을 모두 다시 확인해야 한다
        rules: document.isAbolished
          ? rules.map((rule) => toChangeRule(rule, '폐지됨', []))
          : rules.flatMap((rule) =>
              this.toAffectedRule(
                rule,
                change,
                revisionsByDate.get(effectiveDate)?.get(rule.provisionId ?? ''),
              ),
            ),
        unlinkedRuleCount: document.isAbolished
          ? 0
          : rules.filter(({provisionId}) => !provisionId).length,
      }
    })
  }

  // 새 버전이 시행되는 날에도 쓰이고, 그 전 버전으로 수치를 확인한 규칙
  private activeRules(
    rules: readonly RegulationLimitRule[] = [],
    effectiveDate: string,
  ): RegulationLimitRule[] {
    return rules.filter(
      ({effectiveFrom, effectiveTo}) =>
        effectiveFrom < effectiveDate &&
        (effectiveTo === null || effectiveTo >= effectiveDate),
    )
  }

  /** 규칙의 근거 조문(상위·하위 조문 포함)이 이 개정에서 바뀌었으면 재확인할 규칙이다. */
  private toAffectedRule(
    rule: RegulationLimitRule,
    change: LegalChange,
    revision: ProvisionRevision | undefined,
  ): LegalChangeRule[] {
    if (!revision) return []
    const {result} = revision
    if (result !== '변경됨' && result !== '삭제됨') return []
    const paths = new Set(change.changes.map(({path}) => path))
    const changedArticles = revision.changes
      .map(({article}) => article)
      .filter((article) => paths.has(article))
    if (changedArticles.length === 0) return []
    return [toChangeRule(rule, result, changedArticles)]
  }

  // 개정된 법령·조례를 근거로 쓰는 규칙을 문서별로 모은다. 조문과 연결되지 않은 규칙도 넣는다
  private async findRules(
    changes: readonly LegalChange[],
  ): Promise<Map<string, RegulationLimitRule[]>> {
    const laws = changes.flatMap(({lawVersion}) => lawVersion ?? [])
    const ordinanceIds = uniq(
      changes.flatMap(
        ({ordinanceVersion}) => ordinanceVersion?.ordinanceId ?? [],
      ),
    )
    const keyByLawName = new Map(laws.map((law) => [law.name, lawKey(law)]))
    const versions = await this.ordinances.findBy({
      ordinanceId: In(ordinanceIds),
    })
    const keyBySerialNo = new Map(
      versions.map((version) => [
        version.ordinanceSerialNo,
        ordinanceKey(version),
      ]),
    )
    const verificationStatus = In(USABLE_STATUSES)
    const rules = await this.rules.find({
      where: [
        {
          authorityLevel: '시행령',
          sourceTitle: In([...keyByLawName.keys()]),
          verificationStatus,
        },
        {
          authorityLevel: '조례',
          officialId: In([...keyBySerialNo.keys()]),
          verificationStatus,
        },
      ],
      order: {id: 'ASC'},
    })
    const byDocument = new Map<string, RegulationLimitRule[]>()
    for (const rule of rules) {
      const {authorityLevel, sourceTitle, officialId} = rule
      const key =
        authorityLevel === '조례'
          ? keyBySerialNo.get(officialId ?? '')!
          : keyByLawName.get(sourceTitle)!
      byDocument.set(key, [...(byDocument.get(key) ?? []), rule])
    }
    return byDocument
  }

  // 개정마다 그 시행일을 기준으로 근거 조문이 바뀌었는지 본다. 시행일이 같은 개정은 한 번에 조회한다
  private async findRevisions(
    changes: readonly LegalChange[],
    documents: ReadonlyMap<string, ChangedDocument>,
    rulesByDocument: ReadonlyMap<string, RegulationLimitRule[]>,
  ): Promise<Map<string, Map<string, ProvisionRevision>>> {
    const idsByDate = new Map<string, string[]>()
    for (const {id, effectiveDate} of changes) {
      const rules = this.activeRules(
        rulesByDocument.get(documents.get(id)!.key),
        effectiveDate,
      )
      idsByDate.set(effectiveDate, [
        ...(idsByDate.get(effectiveDate) ?? []),
        ...rules.flatMap(({provisionId}) => provisionId ?? []),
      ])
    }
    const result = new Map<string, Map<string, ProvisionRevision>>()
    for (const [date, ids] of idsByDate) {
      result.set(date, await this.revisionService.getRevisions(ids, date))
    }
    return result
  }
}
