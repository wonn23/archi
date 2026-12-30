import {
  ChangeCheck,
  ChangeCheckStatus,
} from '@/change/entities/change-check.entity'
import {isAbolished} from '@/common/constants/revision-types'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import type {Provision} from '@/law/entities/provision.entity'
import {currentVersions} from '@/law/utils/current-version'
import {lawVersionUrl} from '@/law/utils/law-version-url'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import {NOT_LINKED} from '@/law/utils/provision-revision'
import {attachReviewStates, reviewEnabled} from '@/rule/review/review-state'
import type {IndividualReview, ProvisionRevision} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {groupBy, uniq, uniqBy} from 'lodash'
import {In, LessThanOrEqual, type Repository} from 'typeorm'
import {RuleSetBasis} from './entities/rule-set-basis.entity'
import type {RuleSetStatus, RuleSetType} from './entities/rule-set.entity'
import {Rule} from './entities/rule.entity'
import {dropSuperseded} from './utils/drop-superseded'
import {regionCodesOf} from './utils/region-codes'
import {usableRuleStatuses} from './utils/usable-rule-statuses'

/** 기준일에 쓸 규칙 한 줄과 그 근거 */
export interface CurrentRule {
  rule: Rule
  ruleSetId: string
  regionCode: string
  status: RuleSetStatus
  reviewStatus?: IndividualReview['status']
  preview?: boolean
  currentBasisIds: string[]
  pendingBasisIds?: string[]
  /** 근거 조문이나 별표의 자리(예: 제59조). 조례가 법령의 별표를 따르게 하면 그렇게 정한 조례의 조다 */
  path: string
  sourceTitle: string
  sourceUrl: string
  promulgationNo: string
  effectiveFrom: string
  revision: ProvisionRevision
  /** revision이 어느 조문을 본 결과인지(예: '주차장법 시행령 별표 1') */
  revisionPlace: string
  /**
   * 규칙을 만들 때 대조한 버전이 시행 중인 버전보다 나중에 공포됐지만 먼저 시행됐으면 그 버전. 아니면 null.
   * 시행 중인 버전의 글에 그 개정이 빠져 있을 수 있어, 조문이 바뀐 것과 구분해 알린다.
   */
  overtakenBasis: OvertakenBasis | null
}

export interface OvertakenBasis {
  promulgationNo: string
  effectiveFrom: string
}

type RuleSourcePlace = Omit<
  CurrentRule,
  'rule' | 'ruleSetId' | 'regionCode' | 'status'
>

export interface RuleQueryParams {
  type: RuleSetType
  /** 필지고유번호. 전국 규칙과 이 필지를 관할하는 지역의 규칙을 고른다. 없으면 모든 지역 */
  pnu?: string
  referenceDate: string
  /** 한 묶음만 읽는다. 이미 교체한 묶음도 볼 수 있다 */
  ruleSetId?: string
  /** 계산이 아니라 운영 화면에 보일 때만 켠다. 환경 변수에 상관없이 초안도 읽는다 */
  includesDrafts?: boolean
}

/** 새 법규 DB의 규칙을 기준일에 시행 중인 조문과 함께 읽는다. 검토 종류마다 따로 만들지 않고 함께 쓴다. */
@Injectable()
export class RuleQueryService {
  constructor(
    @InjectRepository(Rule)
    private readonly ruleRepository: Repository<Rule>,
    @InjectRepository(LawVersion)
    private readonly lawVersionRepository: Repository<LawVersion>,
    @InjectRepository(LawVersionProvision)
    private readonly lawVersionProvisionRepository: Repository<LawVersionProvision>,
    @InjectRepository(RuleSetBasis)
    private readonly ruleSetBasisRepository: Repository<RuleSetBasis>,
    @InjectRepository(ChangeCheck)
    private readonly changeCheckRepository: Repository<ChangeCheck>,
  ) {}

  /**
   * 쓸 수 있는 규칙과, 근거 조문이 기준일에도 대조한 글 그대로인지를 돌려준다.
   * 조례가 법령의 별표를 따르게 한 규칙은 그 조례의 조를 근거로 돌려주고, 조례와 별표 가운데 하나라도 바뀌면 알린다.
   * 기준일까지 시행된 버전이 저장돼 있지 않은 법의 규칙과, 그날 전에 시행된 개정 때문에 교체한 묶음은 뺀다.
   */
  async findCurrentRules(params: RuleQueryParams): Promise<CurrentRule[]> {
    const {type, pnu, referenceDate, ruleSetId, includesDrafts} = params
    const regionCodes = pnu && regionCodesOf(pnu)
    const individual = reviewEnabled()
    const statuses = usableRuleStatuses()
    const needsAll = includesDrafts || individual
    const saved = await this.ruleRepository.find({
      relations: {ruleSet: true, provision: {law: true}},
      where: {
        ...(ruleSetId && {ruleSetId}),
        ruleSet: {
          type,
          status: In(needsAll ? ['확인', '초안'] : statuses),
          ...(regionCodes && {regionCode: In(regionCodes)}),
        },
      },
      order: {id: 'ASC'},
    })
    const rules = ruleSetId
      ? saved
      : await this.dropReplaced(saved, referenceDate)
    if (rules.length === 0) return []
    const basis = await this.findBasis(rules)
    const provisions = uniqBy(
      [
        ...rules.map(({provision}) => provision),
        ...basis.map(({text}) => text.provision),
      ],
      'id',
    )
    const lawVersions = await this.lawVersionRepository.find({
      relations: {law: true},
      where: {lawId: In(uniq(provisions.map(({lawId}) => lawId)))},
    })
    const versions = currentVersions(lawVersions, referenceDate)
    const currentTexts = await this.findCurrentTexts(
      [...versions.values()],
      provisions,
    )
    const pending = individual
      ? await this.findPendingBasis(
          lawVersions,
          referenceDate,
          provisions,
          currentTexts,
        )
      : new Map<string, string[]>()
    const overtaken = await this.findOvertakenTexts(
      lawVersions.filter(({lawId, effectiveDate, promulgatedDate}) => {
        const inForce = versions.get(lawId)
        return (
          inForce !== undefined &&
          effectiveDate <= referenceDate &&
          promulgatedDate > inForce.promulgatedDate
        )
      }),
      basis.map(({text}) => text),
    )
    const basisBySet = groupBy(basis, 'ruleSetId')
    const toSource = (
      ruleSetId: string,
      provision: Provision,
    ): RuleSourcePlace | null => {
      const {id, law, path} = provision
      const version = versions.get(law.id)
      if (!version) return null
      const sourceUrl = lawVersionUrl(law.kind, version)
      const checked = (basisBySet[ruleSetId] ?? [])
        .map(({text}) => text)
        .filter(({provisionId}) => provisionId === id)
      const current = currentTexts.get(id)
      const revision = this.toRevision(
        path,
        version,
        sourceUrl,
        current,
        checked,
      )
      const later = checked.flatMap((text) => overtaken.get(text.id) ?? [])[0]
      const isLaterBasis = later && revision.result !== '변경없음'
      return {
        currentBasisIds: current ? [current.id] : [],
        pendingBasisIds: pending.get(id) ?? [],
        path,
        sourceTitle: version.name,
        sourceUrl,
        promulgationNo: version.promulgationNo,
        effectiveFrom: version.effectiveDate,
        revision,
        revisionPlace: `${version.name} ${path}`,
        overtakenBasis: isLaterBasis
          ? {
              promulgationNo: later.promulgationNo,
              effectiveFrom: later.effectiveDate,
            }
          : null,
      }
    }
    const current = rules.flatMap((rule) => {
      const {ruleSetId, ruleSet, provision} = rule
      const {regionCode, status} = ruleSet
      const own = toSource(ruleSetId, provision)
      if (!own) return []
      const item = {rule, ruleSetId, regionCode, status}
      const isDelegated = regionCode !== '' && provision.law.kind === '법령'
      if (!isDelegated) return {...item, ...own}
      const delegating = (basisBySet[ruleSetId] ?? [])
        .map(({text}) => text.provision)
        .filter(({law, path}) => law.kind !== '법령' && /^제\d+조/.test(path))
        .flatMap((article) => toSource(ruleSetId, article) ?? [])
      const [first] = delegating
      if (!first)
        return individual
          ? {...item, ...own, revision: NOT_LINKED}
          : {...item, ...own}
      const {revision, revisionPlace, overtakenBasis} =
        [...delegating, own].find(
          (source) => source.revision.result !== '변경없음',
        ) ?? first
      return {
        ...item,
        ...first,
        currentBasisIds: uniq(
          [own, ...delegating].flatMap((source) => source.currentBasisIds),
        ).sort(),
        pendingBasisIds: uniq(
          [own, ...delegating].flatMap(
            (source) => source.pendingBasisIds ?? [],
          ),
        ).sort(),
        path: uniq(delegating.map(({path}) => path)).join(', '),
        revision,
        revisionPlace,
        overtakenBasis,
      }
    })
    if (!individual) return dropSuperseded(current)
    if (includesDrafts) return current
    // 판본을 먼저 고른 뒤 폐기를 제외해야 이미 대체된 옛 판본으로 되돌아가지 않는다.
    const reviews = await attachReviewStates(
      this.ruleRepository.manager,
      current,
    )
    const reviewed = current.map((row, index): CurrentRule => {
      const {status: reviewStatus} = reviews[index]!
      const confirmed =
        reviewStatus === '확인' && row.revision.result === '변경없음'
      return {
        ...row,
        status: confirmed ? '확인' : '초안',
        reviewStatus,
        preview: reviewStatus === '초안' && statuses.includes('초안'),
      }
    })
    return dropSuperseded(reviewed).filter(
      ({reviewStatus}) => reviewStatus !== '폐기',
    )
  }

  private async findPendingBasis(
    versions: LawVersion[],
    referenceDate: string,
    provisions: Provision[],
    current: Map<string, ProvisionText>,
  ): Promise<Map<string, string[]>> {
    const upcoming = versions.filter(
      ({effectiveDate}) => effectiveDate > referenceDate,
    )
    const result = new Map<string, string[]>()
    const hasUpcoming = upcoming.length > 0
    if (!hasUpcoming) return result
    const rows = await this.lawVersionProvisionRepository.find({
      select: {provisionId: true, textId: true},
      where: {
        lawVersionId: In(upcoming.map(({id}) => id)),
        provisionId: In(provisions.map(({id}) => id)),
      },
    })
    for (const {provisionId, textId} of rows) {
      const unchanged = current.get(provisionId)?.id === textId
      if (unchanged) continue
      result.set(
        provisionId,
        uniq([...(result.get(provisionId) ?? []), textId]).sort(),
      )
    }
    return result
  }

  // 사람이 '교체함'으로 처리한 묶음은 원인이 된 개정의 시행일부터 쓰지 않는다
  private async dropReplaced(
    rules: Rule[],
    referenceDate: string,
  ): Promise<Rule[]> {
    if (rules.length === 0) return rules
    const checks = await this.changeCheckRepository.find({
      select: {id: true, targetRuleSetId: true},
      where: {
        status: ChangeCheckStatus.교체함,
        targetRuleSetId: In(uniq(rules.map(({ruleSetId}) => ruleSetId))),
        cause: {lawVersion: {effectiveDate: LessThanOrEqual(referenceDate)}},
      },
    })
    const replaced = new Set(checks.map(({targetRuleSetId}) => targetRuleSetId))
    return rules.filter(({ruleSetId}) => !replaced.has(ruleSetId))
  }

  // 시행 중인 버전에서 규칙의 근거 자리에 있는 글
  private async findCurrentTexts(
    versions: LawVersion[],
    provisions: Provision[],
  ): Promise<Map<string, ProvisionText>> {
    const rows = await this.lawVersionProvisionRepository.find({
      relations: {text: true},
      where: {
        lawVersionId: In(versions.map(({id}) => id)),
        provisionId: In(provisions.map(({id}) => id)),
      },
    })
    return new Map(rows.map(({provisionId, text}) => [provisionId, text]))
  }

  // 규칙을 만들 때 대조한 글. 묶음과 자리마다 여럿일 수 있다
  private async findBasis(rules: Rule[]): Promise<RuleSetBasis[]> {
    return this.ruleSetBasisRepository.find({
      relations: {text: {provision: {law: true}}},
      where: {ruleSetId: In(uniq(rules.map(({ruleSetId}) => ruleSetId)))},
    })
  }

  // 시행 중인 버전보다 나중에 공포됐지만 먼저 시행된 버전에 들어 있는 근거 글
  private async findOvertakenTexts(
    versions: LawVersion[],
    texts: ProvisionText[],
  ): Promise<Map<string, LawVersion>> {
    if (versions.length === 0) return new Map()
    const rows = await this.lawVersionProvisionRepository.findBy({
      lawVersionId: In(versions.map(({id}) => id)),
      textId: In(uniq(texts.map(({id}) => id))),
    })
    const byId = new Map(versions.map((version) => [version.id, version]))
    return new Map(
      rows.flatMap(({textId, lawVersionId}) => {
        const version = byId.get(lawVersionId)
        return version ? [[textId, version] as const] : []
      }),
    )
  }

  private toRevision(
    path: string,
    version: LawVersion,
    sourceUrl: string,
    current: ProvisionText | undefined,
    checked: ProvisionText[],
  ): ProvisionRevision {
    const {effectiveDate: effectiveFrom, contentSavedAt, revisionType} = version
    if (isAbolished(revisionType)) {
      return {result: '폐지됨', effectiveFrom, sourceUrl, changes: []}
    }
    const hasNothingToCompare = contentSavedAt === null || checked.length === 0
    if (hasNothingToCompare) return NOT_LINKED
    const previousText = checked.at(-1)!.body
    const isDeleted = !current || current.contentHash === DELETED_HASH
    if (isDeleted) {
      const changes = [{article: path, previousText, currentText: null}]
      return {result: '삭제됨', effectiveFrom, sourceUrl, changes}
    }
    const isUnchanged = checked.some(({id}) => id === current.id)
    if (isUnchanged) {
      return {result: '변경없음', effectiveFrom, sourceUrl, changes: []}
    }
    const changes = [{article: path, previousText, currentText: current.body}]
    return {result: '변경됨', effectiveFrom, sourceUrl, changes}
  }
}
