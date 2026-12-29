import {isAbolished} from '@/common/constants/revision-types'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {lawVersionUrl} from '@/law/utils/law-version-url'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {Rule} from '@/rule/entities/rule.entity'
import {regionName} from '@/rule/utils/region-name'
import type {
  LegalChange,
  LegalChangeDecisionResult,
  LegalChangeDetail,
  LegalChangeHandledRule,
  LegalChangeRule,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {groupBy, orderBy, uniq, uniqBy} from 'lodash'
import {In, IsNull, Not, type Repository} from 'typeorm'
import {ChangeDiffService, type VersionDiff} from './change-diff.service'
import {ChangeCheck, ChangeCheckStatus} from './entities/change-check.entity'
import type {VersionPair} from './utils/version-diff'

/** 저장된 개정과 그 때문에 다시 확인할 규칙 묶음을 읽는다. */
@Injectable()
export class ChangeQueryService {
  constructor(
    private readonly diffService: ChangeDiffService,
    @InjectRepository(ProvisionText)
    private readonly provisionTextRepository: Repository<ProvisionText>,
    @InjectRepository(ChangeCheck)
    private readonly changeCheckRepository: Repository<ChangeCheck>,
    @InjectRepository(RuleSetBasis)
    private readonly ruleSetBasisRepository: Repository<RuleSetBasis>,
    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,
  ) {}

  /** 앞 버전이 저장돼 있는 모든 개정. 재확인할 규칙이 있는 것이 먼저, 그 안에서는 시행일이 늦은 것이 먼저다. */
  async findChanges(today: string): Promise<LegalChange[]> {
    const pairs = await this.diffService.findPairs(today)
    return this.toChanges(pairs, today)
  }

  async toChanges(
    pairs: readonly VersionPair<LawVersion>[],
    today: string,
  ): Promise<LegalChange[]> {
    const diffs = await this.diffService.findDiffs(pairs)
    const rules = await this.findRules(diffs)
    const handledRules = await this.findHandledRules(diffs)
    const changes = diffs.map((diff): LegalChange => {
      const {previous, next, changes: places} = diff
      const {id, law, name, effectiveDate, revisionType} = next
      const hasAbolished = isAbolished(revisionType)
      return {
        id,
        documentName: name,
        previousName: previous.name === name ? null : previous.name,
        localGovernmentName:
          law.kind === '자치법규' ? regionName(law.regionCode, name) : null,
        previousEffectiveFrom: previous.effectiveDate,
        promulgatedDate: next.promulgatedDate,
        effectiveFrom: effectiveDate,
        isUpcoming: effectiveDate > today,
        isAbolished: hasAbolished,
        sourceUrl: lawVersionUrl(law.kind, next),
        detectedAt: next.contentSavedAt!.toISOString(),
        articles: hasAbolished
          ? []
          : places.map(({path, kind}) => ({article: path, kind})),
        rules: rules.get(id) ?? [],
        handledRules: handledRules.get(id) ?? [],
      }
    })
    return orderBy(
      changes,
      [({rules: items}) => items.length > 0, 'effectiveFrom'],
      ['desc', 'desc'],
    )
  }

  /** 개정 하나의 바뀐 조와 별표마다 옛 글과 새 글. */
  async findDetail(id: string, today: string): Promise<LegalChangeDetail> {
    const pairs = await this.diffService.findPairs(today)
    const pair = pairs.find(({next}) => next.id === id)
    NotFound.assert(pair, '개정 기록을 찾을 수 없습니다')
    const [diff] = await this.diffService.findDiffs([pair])
    const {changes} = diff!
    const texts = await this.provisionTextRepository.find({
      select: {id: true, title: true, body: true, contentHash: true},
      where: {
        id: In(
          changes.flatMap(({previous, next}) =>
            [previous, next].flatMap((text) => text?.textId ?? []),
          ),
        ),
      },
    })
    const bodies = new Map(
      texts.map(({id: textId, title, body, contentHash}) => [
        textId,
        // 글을 뽑지 못한 별표는 파일로 바뀜을 가렸으므로 제목이라도 보인다
        contentHash === DELETED_HASH
          ? null
          : body || `${title} (파일로만 제공되는 별표)`,
      ]),
    )
    const hasAbolished = isAbolished(pair.next.revisionType)
    return {
      id,
      articles: hasAbolished
        ? []
        : changes.map(({path, kind, previous, next}) => ({
            article: path,
            kind,
            previousText: (previous && bodies.get(previous.textId)) ?? null,
            currentText: (next && bodies.get(next.textId)) ?? null,
          })),
    }
  }

  // 새 버전(law_version.id)마다 아직 처리하지 않은 규칙 묶음
  private async findRules(
    diffs: readonly VersionDiff[],
  ): Promise<Map<string, LegalChangeRule[]>> {
    const checks = await this.changeCheckRepository.find({
      relations: {
        cause: {provision: true, lawVersion: true, text: true},
        targetRuleSet: true,
      },
      select: {
        id: true,
        targetRuleSetId: true,
        cause: {
          id: true,
          lawVersionId: true,
          provisionId: true,
          provision: {id: true, path: true},
          lawVersion: {id: true, revisionType: true},
          text: {id: true, contentHash: true},
        },
        targetRuleSet: {id: true, type: true, regionCode: true},
      },
      where: {
        status: ChangeCheckStatus.대기,
        targetRuleSetId: Not(IsNull()),
        cause: {lawVersionId: In(diffs.map(({next}) => next.id))},
      },
      order: {id: 'ASC'},
    })
    if (checks.length === 0) return new Map()
    const ruleSetIds = uniq(checks.map(({targetRuleSetId}) => targetRuleSetId!))
    const basis = groupBy(await this.findBasis(ruleSetIds), 'ruleSetId')
    const counts = await this.countRules(ruleSetIds)
    return new Map(
      Object.entries(groupBy(checks, 'cause.lawVersionId')).map(
        ([versionId, items]) => [
          versionId,
          Object.values(groupBy(items, 'targetRuleSetId')).map((group) => {
            const {type, regionCode, id} = group[0]!.targetRuleSet!
            const own = basis[id] ?? []
            const basisPlaces = new Set(own.map(({provisionId}) => provisionId))
            const direct = group.filter(({cause}) =>
              basisPlaces.has(cause.provisionId),
            )
            const hasAbolished = isAbolished(
              group[0]!.cause.lawVersion.revisionType,
            )
            const isDeleted = direct.some(
              ({cause}) => cause.text.contentHash === DELETED_HASH,
            )
            const directResult = isDeleted ? '삭제됨' : '변경됨'
            const revised = direct.length > 0 ? directResult : '연계변경'
            const ordinance = own.find(({law}) => law.kind === '자치법규')
            return {
              ruleSetId: id,
              type,
              jurisdiction: regionName(regionCode, ordinance?.law.name ?? ''),
              ruleCount: counts.get(id) ?? 0,
              sourceArticles: uniq(
                own.map(({law, path}) => `${law.name} ${path}`),
              ),
              result: hasAbolished ? '폐지됨' : revised,
              changedArticles: uniq(
                group.map(({cause}) => cause.provision.path),
              ),
            }
          }),
        ],
      ),
    )
  }

  // 새 버전(law_version.id)마다 사람이 처리한 규칙 묶음. 최근에 처리한 것이 먼저다
  private async findHandledRules(
    diffs: readonly VersionDiff[],
  ): Promise<Map<string, LegalChangeHandledRule[]>> {
    const checks = await this.changeCheckRepository.find({
      relations: {cause: true, targetRuleSet: true},
      where: {
        status: Not(ChangeCheckStatus.대기),
        targetRuleSetId: Not(IsNull()),
        cause: {lawVersionId: In(diffs.map(({next}) => next.id))},
      },
      order: {doneAt: 'DESC', id: 'ASC'},
    })
    if (checks.length === 0) return new Map()
    const basis = groupBy(
      await this.findBasis(uniq(checks.map((check) => check.targetRuleSetId!))),
      'ruleSetId',
    )
    return new Map(
      Object.entries(groupBy(checks, 'cause.lawVersionId')).map(
        ([versionId, items]) => [
          versionId,
          uniqBy(items, 'targetRuleSetId').map((check) => {
            const {targetRuleSet, status, doneBy, doneAt, note} = check
            const {id, type, regionCode} = targetRuleSet!
            const ordinance = basis[id]?.find(
              ({law}) => law.kind === '자치법규',
            )
            return {
              ruleSetId: id,
              type,
              jurisdiction: regionName(regionCode, ordinance?.law.name ?? ''),
              status: status as LegalChangeDecisionResult,
              doneBy: doneBy ?? '',
              doneAt: doneAt?.toISOString() ?? '',
              note,
            }
          }),
        ],
      ),
    )
  }

  private async findBasis(ruleSetIds: string[]) {
    const rows = await this.ruleSetBasisRepository.find({
      select: {
        id: true,
        ruleSetId: true,
        text: {
          id: true,
          provision: {
            id: true,
            path: true,
            law: {id: true, name: true, kind: true},
          },
        },
      },
      relations: {text: {provision: {law: true}}},
      where: {ruleSetId: In(ruleSetIds)},
      order: {id: 'ASC'},
    })
    return rows.map(({ruleSetId, text}) => {
      const {id: provisionId, path, law} = text.provision
      return {ruleSetId, provisionId, path, law}
    })
  }

  private async countRules(ruleSetIds: string[]): Promise<Map<string, number>> {
    const rows = await this.ruleRepository
      .createQueryBuilder('rule')
      .select('rule.ruleSetId', 'ruleSetId')
      .addSelect('COUNT(*)', 'count')
      .where('rule.ruleSetId = ANY(:ruleSetIds)', {ruleSetIds})
      .groupBy('rule.ruleSetId')
      .getRawMany<{ruleSetId: string; count: string}>()
    return new Map(rows.map(({ruleSetId, count}) => [ruleSetId, Number(count)]))
  }
}
