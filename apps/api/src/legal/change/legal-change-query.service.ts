import {isAbolished} from '@/common/constants/revision-types'
import {seoulToday} from '@/common/utils/seoul-today'
import {LegalChange} from '@/legal/change/entities/legal-change.entity'
import {LegalSyncRun} from '@/legal/change/entities/legal-sync-run.entity'
import {toTopArticles} from '@/legal/change/utils/top-articles'
import {LegalDocument} from '@/legal/document/entities/legal-document.entity'
import {LegalProvision} from '@/legal/document/entities/legal-provision.entity'
import {ProvisionRevisionService} from '@/legal/document/provision-revision.service'
import {documentSourceUrl} from '@/legal/document/utils/document-source-url'
import {toFlatRule, type FlatRule} from '@/legal/rules/utils/flat-rule'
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
import {orderBy, partition, uniq} from 'lodash'
import {In, IsNull, Not, Raw, Repository} from 'typeorm'

/** 같은 법령·자치법규의 모든 버전이 공유하는 값 */
const documentKeyOf = ({kind, sourceId}: LegalDocument) => `${kind}|${sourceId}`

type LimitRule = FlatRule<RegulationLimitRule>

const toChangeRule = (
  rule: LimitRule,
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
export class LegalChangeQueryService {
  constructor(
    private readonly revisionService: ProvisionRevisionService,
    @InjectRepository(LegalChange)
    private readonly changes: Repository<LegalChange>,
    @InjectRepository(LegalSyncRun)
    private readonly syncRun: Repository<LegalSyncRun>,
    @InjectRepository(LegalProvision)
    private readonly provisions: Repository<LegalProvision>,
    @InjectRepository(LegalDocument)
    private readonly documents: Repository<LegalDocument>,
    @InjectRepository(RegulationLimitRule)
    private readonly rules: Repository<RegulationLimitRule>,
  ) {}

  async getLegalChanges(): Promise<LegalChanges> {
    const [lastCheck, lastFinished, lastSent, changes] = await Promise.all([
      this.findLastCheck(),
      this.syncRun.findOne({
        where: {finishedAt: Not(IsNull())},
        order: {id: 'DESC'},
      }),
      this.syncRun.findOne({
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

  // 지금 확인하는 중이거나 도중에 꺼진 실행은 결과가 없으므로 건너뛴다
  private async findLastCheck(): Promise<LegalCheck | null> {
    const run = await this.syncRun.findOne({
      where: [
        {finishedAt: Not(IsNull())},
        {failures: Raw((column) => `jsonb_array_length(${column}) > 0`)},
      ],
      order: {id: 'DESC'},
    })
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
      relations: {document: true, previousDocument: true},
      order: {id: 'ASC'},
    })
    const rulesByDocument = await this.findRules(changes)
    const revisionsByDate = await this.findRevisions(changes, rulesByDocument)
    return changes.map((change) => {
      const {id, document, previousDocument, effectiveDate, detectedAt} = change
      const isDocumentAbolished = isAbolished(document.revisionType)
      const rules = this.activeRules(
        rulesByDocument.get(documentKeyOf(document)),
        effectiveDate,
      )
      return {
        id,
        documentName: document.name,
        localGovernmentName: document.localGovernment,
        previousEffectiveFrom: previousDocument.effectiveDate,
        effectiveFrom: effectiveDate,
        isUpcoming: effectiveDate > today,
        isAbolished: isDocumentAbolished,
        sourceUrl: documentSourceUrl(document),
        detectedAt: detectedAt.toISOString(),
        articles: toTopArticles(change.changes),
        // 폐지되면 조문과 연결됐는지와 관계없이 그 조례의 규칙을 모두 다시 확인해야 한다
        rules: isDocumentAbolished
          ? rules.map((rule) => toChangeRule(rule, '폐지됨', []))
          : rules.flatMap((rule) =>
              this.toAffectedRule(
                rule,
                change,
                revisionsByDate.get(effectiveDate)?.get(rule.provisionId ?? ''),
              ),
            ),
        unlinkedRuleCount: isDocumentAbolished
          ? 0
          : rules.filter(({provisionId}) => !provisionId).length,
      }
    })
  }

  // 새 버전이 시행되는 날에도 쓰이고, 그 전 버전으로 수치를 확인한 규칙
  private activeRules(
    rules: readonly LimitRule[] = [],
    effectiveDate: string,
  ): LimitRule[] {
    return rules.filter(
      ({effectiveFrom, effectiveTo}) =>
        effectiveFrom < effectiveDate &&
        (effectiveTo === null || effectiveTo >= effectiveDate),
    )
  }

  /** 규칙의 근거 조문(상위·하위 조문 포함)이 이 개정에서 바뀌었으면 재확인할 규칙이다. */
  private toAffectedRule(
    rule: LimitRule,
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
  ): Promise<Map<string, LimitRule[]>> {
    const [laws, ordinances] = partition(
      changes.map(({document}) => document),
      ({kind}) => kind === '법령',
    )
    const keyByLawName = new Map(
      laws.map((law) => [law.name, documentKeyOf(law)]),
    )
    const versions = await this.documents.findBy({
      kind: '자치법규',
      sourceId: In(uniq(ordinances.map(({sourceId}) => sourceId))),
    })
    const keyBySerialNo = new Map(
      versions.map((version) => [version.serialNo, documentKeyOf(version)]),
    )
    const verificationStatus = In(USABLE_STATUSES)
    const rules = await this.rules.find({
      relations: {rule: {provisions: true}},
      where: [
        {
          rule: {
            authorityLevel: '시행령',
            sourceTitle: In([...keyByLawName.keys()]),
            verificationStatus,
          },
        },
        {
          rule: {
            authorityLevel: '조례',
            serialNo: In([...keyBySerialNo.keys()]),
            verificationStatus,
          },
        },
      ],
      order: {ruleId: 'ASC'},
    })
    const byDocument = new Map<string, LimitRule[]>()
    for (const rule of rules.map((row) => toFlatRule(row))) {
      const {authorityLevel, sourceTitle, serialNo} = rule
      const key =
        authorityLevel === '조례'
          ? keyBySerialNo.get(serialNo ?? '')!
          : keyByLawName.get(sourceTitle)!
      byDocument.set(key, [...(byDocument.get(key) ?? []), rule])
    }
    return byDocument
  }

  // 개정마다 그 시행일을 기준으로 근거 조문이 바뀌었는지 본다. 시행일이 같은 개정은 한 번에 조회한다
  private async findRevisions(
    changes: readonly LegalChange[],
    rulesByDocument: ReadonlyMap<string, LimitRule[]>,
  ): Promise<Map<string, Map<string, ProvisionRevision>>> {
    const idsByDate = new Map<string, string[]>()
    for (const {document, effectiveDate} of changes) {
      const rules = this.activeRules(
        rulesByDocument.get(documentKeyOf(document)),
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
