import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {LawVersion} from '@/law/entities/law-version.entity'
import {ProvisionLink} from '@/law/entities/provision-link.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {currentVersions, orderKey} from '@/law/utils/current-version'
import {toComparableName, toComparableTitle} from '@/law/utils/law-links'
import {DELETED_HASH, WHOLE_LAW_PATH} from '@/law/utils/provision-draft'
import {RuleSetBasis} from '@/rule/entities/rule-set-basis.entity'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {chunk, groupBy} from 'lodash'
import {type DataSource, type EntityManager, In} from 'typeorm'
import {ChangeDiffService, type VersionDiff} from './change-diff.service'
import {ChangeCheck, ChangeCheckStatus} from './entities/change-check.entity'
import {type LinkGraph, toLinkGraph} from './utils/impact'
import {type BasisRow, type NewCheck, toChecks} from './utils/to-checks'

type LinkRow = Pick<ProvisionLink, 'fromTextId' | 'toProvisionId' | 'type'> & {
  fromProvisionId: string
}

const INSERT_SIZE = 1000

const checkKey = (check: NewCheck): string => {
  const {causeId, targetRuleSetId, targetProvisionId, reason} = check
  return [causeId, targetRuleSetId, targetProvisionId, reason].join('|')
}

/**
 * 바뀐 조문과 그 때문에 다시 확인할 규칙 묶음을 change_check에 '대기'로 적는다. 규칙의 값과 상태는 고치지 않는다.
 * 저장된 버전만 보고 매번 처음부터 다시 견주므로, 앞 실행이 어디서 멈췄든 빠진 것만 더해진다.
 */
@Injectable()
export class ChangeRecorderService {
  constructor(
    private readonly diffService: ChangeDiffService,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /** 새로 적은 확인할 일의 수를 돌려준다. */
  async record(today: string): Promise<number> {
    const pairs = await this.diffService.findPairs(today)
    // 1. 앞 버전에 있던 자리가 없어졌으면 'DELETED' 글을 잇는다. 그래야 원인으로 가리킬 행이 있다
    for (const diff of await this.diffService.findDiffs(pairs)) {
      await this.db.transaction((manager) => this.linkDeleted(manager, diff))
    }
    // 2. 있던 연결을 바뀐 글로 잇는다. 연결을 따라가기 전에 모두 마쳐야 한다
    const diffs = await this.diffService.findDiffs(pairs)
    for (const diff of diffs) {
      await this.db.transaction((manager) => this.copyLinks(manager, diff))
    }
    // 3. 영향받는 규칙 묶음을 찾아 적는다
    return this.recordChecks(diffs)
  }

  private async linkDeleted(
    manager: EntityManager,
    diff: VersionDiff,
  ): Promise<void> {
    const {next, changes} = diff
    const places = changes.filter((change) => change.next === null)
    if (places.length === 0) return
    const provisionIds = places.map(({provisionId}) => provisionId)
    await manager
      .createQueryBuilder()
      .insert()
      .into(ProvisionText)
      .values(
        provisionIds.map((provisionId) => ({
          provisionId,
          title: '',
          body: '',
          items: [],
          files: [],
          contentHash: DELETED_HASH,
        })),
      )
      .orIgnore()
      .execute()
    const texts = await manager.find(ProvisionText, {
      select: {id: true, provisionId: true},
      where: {provisionId: In(provisionIds), contentHash: DELETED_HASH},
    })
    await manager
      .createQueryBuilder()
      .insert()
      .into(LawVersionProvision)
      .values(
        texts.map(({id, provisionId}) => ({
          lawVersionId: next.id,
          provisionId,
          textId: id,
          origin: '원문' as const,
        })),
      )
      .orIgnore()
      .execute()
  }

  /**
   * 바뀐 글에 연결이 하나도 없을 때만 앞 글의 연결을 옮긴다. 새 연결은 찾지 않는다.
   * 제목이 달라졌으면 같은 번호의 다른 조일 수 있고, 인용은 새 글에서 빠졌을 수 있어 옮기지 않는다. 사람이 넣은 것은 늘 옮긴다.
   */
  private async copyLinks(
    manager: EntityManager,
    diff: VersionDiff,
  ): Promise<void> {
    const revised = diff.changes.filter(({kind}) => kind === '수정')
    if (revised.length === 0) return
    const links = await manager.find(ProvisionLink, {
      relations: {toProvision: {law: true}},
      where: {
        fromTextId: In(
          revised.flatMap(({previous, next}) => [
            previous!.textId,
            next!.textId,
          ]),
        ),
      },
    })
    const linksByText = groupBy(links, 'fromTextId')
    const targets = revised.filter(
      ({previous, next}) =>
        linksByText[previous!.textId] && !linksByText[next!.textId],
    )
    if (targets.length === 0) return
    const texts = await manager.find(ProvisionText, {
      select: {id: true, title: true, body: true},
      where: {
        id: In(
          targets.flatMap(({previous, next}) => [
            previous!.textId,
            next!.textId,
          ]),
        ),
      },
    })
    const textById = new Map(texts.map((text) => [text.id, text]))
    const copied = targets.flatMap(({previous, next}) => {
      const oldText = textById.get(previous!.textId)!
      const newText = textById.get(next!.textId)!
      const isSameArticle =
        toComparableTitle(oldText.title) === toComparableTitle(newText.title)
      const body = toComparableName(newText.body)
      return linksByText[oldText.id]!.filter((link) => {
        const {type, origin, toProvision} = link
        const {path, law} = toProvision
        const cited = path === WHOLE_LAW_PATH ? law.name : path
        const isStillCited = body.includes(toComparableName(cited))
        return (
          origin === '사람' ||
          (isSameArticle && (type === '위임' || isStillCited))
        )
      }).map(({toProvisionId, type, origin}) => ({
        fromTextId: newText.id,
        toProvisionId,
        type,
        origin,
      }))
    })
    if (copied.length === 0) return
    await manager
      .createQueryBuilder()
      .insert()
      .into(ProvisionLink)
      .values(copied)
      .orIgnore()
      .execute()
  }

  private async recordChecks(diffs: VersionDiff[]): Promise<number> {
    const {links, liveTextsAt} = await this.loadLinks()
    const basis = await this.loadBasis()
    const replacedFrom = await this.findReplacedDates()
    const graphs = new Map<string, LinkGraph>()
    // 원인의 시행일에 시행 중이거나 그 뒤에 시행되는 글의 연결만 따라간다
    const graphAt = (date: string): LinkGraph => {
      const saved = graphs.get(date)
      if (saved) return saved
      const live = liveTextsAt(date)
      const graph = toLinkGraph(
        links.filter(({fromTextId}) => live.has(fromTextId)),
      )
      graphs.set(date, graph)
      return graph
    }
    const linksByText = groupBy(links, 'fromTextId')
    const hasDelegation = (textId: string): boolean =>
      (linksByText[textId] ?? []).some(({type}) => type === '위임')

    let count = 0
    for (const diff of diffs) {
      const {next, changes} = diff
      const graph = graphAt(next.effectiveDate)
      const checks = toChecks({diff, graph, basis, replacedFrom})
      // 위임받았다는 연결을 새 글로 옮기지 못했으면 사람이 이어야 한다
      const broken = changes.filter(
        ({kind, previous, next: placed}) =>
          kind === '수정' &&
          hasDelegation(previous!.textId) &&
          !hasDelegation(placed!.textId),
      )
      count += await this.saveChecks([
        ...checks,
        ...broken.map(({provisionId, next: placed}) => ({
          causeId: placed!.id,
          targetRuleSetId: null,
          targetProvisionId: provisionId,
          reason: '연결끊김' as const,
        })),
      ])
    }
    return count
  }

  // 같은 원인과 대상의 할 일이 있으면 사람이 이미 처리한 것이라도 다시 만들지 않는다
  private async saveChecks(checks: NewCheck[]): Promise<number> {
    if (checks.length === 0) return 0
    return this.db.transaction(async (manager) => {
      const saved = await manager.findBy(ChangeCheck, {
        causeId: In(checks.map(({causeId}) => causeId)),
      })
      const savedKeys = new Set(saved.map(checkKey))
      const added = checks.filter((check) => !savedKeys.has(checkKey(check)))
      for (const values of chunk(added, INSERT_SIZE)) {
        await manager.insert(ChangeCheck, values)
      }
      return added.length
    })
  }

  private async loadLinks() {
    const links = await this.db
      .getRepository(ProvisionLink)
      .createQueryBuilder('link')
      .innerJoin('link.fromText', 'text')
      .select('link.fromTextId', 'fromTextId')
      .addSelect('link.toProvisionId', 'toProvisionId')
      .addSelect('link.type', 'type')
      .addSelect('text.provisionId', 'fromProvisionId')
      .getRawMany<LinkRow>()
    const versions = await this.db
      .getRepository(LawVersion)
      .find({relations: {law: true}})
    const placed = await this.db
      .getRepository(LawVersionProvision)
      .createQueryBuilder('placed')
      .select('placed.textId', 'textId')
      .addSelect('placed.lawVersionId', 'lawVersionId')
      .where('placed.textId = ANY(:textIds)', {
        textIds: [...new Set(links.map(({fromTextId}) => fromTextId))],
      })
      .getRawMany<{textId: string; lawVersionId: string}>()
    const liveTextsAt = (date: string): Set<string> => {
      const current = currentVersions(versions, date)
      const liveVersions = new Set(
        versions
          .filter((version) => {
            const {id, lawId, effectiveDate} = version
            const inForce = current.get(lawId)
            const isLater =
              effectiveDate > date &&
              (!inForce || orderKey(version) > orderKey(inForce))
            return id === inForce?.id || isLater
          })
          .map(({id}) => id),
      )
      return new Set(
        placed
          .filter(({lawVersionId}) => liveVersions.has(lawVersionId))
          .map(({textId}) => textId),
      )
    }
    return {links, liveTextsAt}
  }

  private async loadBasis(): Promise<BasisRow[]> {
    const rows = await this.db.getRepository(RuleSetBasis).find({
      select: {
        id: true,
        textId: true,
        text: {id: true, provisionId: true},
      },
      relations: {ruleSet: true, text: true},
    })
    return rows.map(({ruleSet, textId, text}) => ({
      ruleSet,
      textId,
      provisionId: text.provisionId,
    }))
  }

  // 새 묶음으로 바꾼 묶음이 쓰이지 않게 된 날. 그 뒤의 개정은 새 묶음에서 확인한다
  private async findReplacedDates(): Promise<Map<string, string>> {
    const checks = await this.db.getRepository(ChangeCheck).find({
      relations: {cause: {lawVersion: true}},
      where: {status: ChangeCheckStatus.교체함},
    })
    const dates = new Map<string, string>()
    for (const {targetRuleSetId, cause} of checks) {
      if (targetRuleSetId === null) continue
      const {effectiveDate} = cause.lawVersion
      const saved = dates.get(targetRuleSetId)
      const isEarlier = saved === undefined || effectiveDate < saved
      if (isEarlier) dates.set(targetRuleSetId, effectiveDate)
    }
    return dates
  }
}
