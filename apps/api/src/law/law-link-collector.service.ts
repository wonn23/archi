import {LawNotFoundError} from '@/common/errors/law.error'
import {LawApiClient} from '@/law-open-api/law-api.client'
import type {LawSearchItem} from '@/law-open-api/utils/law'
import type {OrdinanceLink} from '@/law-open-api/utils/law-linkage'
import {LawVersionProvision} from '@/law/entities/law-version-provision.entity'
import {Law, type LawKind} from '@/law/entities/law.entity'
import {
  ProvisionLink,
  type ProvisionLinkType,
} from '@/law/entities/provision-link.entity'
import {ProvisionText} from '@/law/entities/provision-text.entity'
import {Provision} from '@/law/entities/provision.entity'
import {
  type CitationRef,
  lawNameFromText,
  type DelegationRef,
  isCommonTitle,
  toComparableName,
  toComparableTitle,
  toLawLinks,
  toRangePaths,
} from '@/law/utils/law-links'
import {DELETED_HASH} from '@/law/utils/provision-draft'
import {Injectable} from '@nestjs/common'
import {InjectDataSource} from '@nestjs/typeorm'
import {chunk, groupBy, mapValues, uniq, uniqBy} from 'lodash'
import {type DataSource, type EntityManager, In, Not} from 'typeorm'
import {WHOLE_LAW_PATH} from './law-store.service'

export interface LinkResult {
  /** 이번에 새로 저장한 연결 */
  savedCount: number
  /** 이미 저장한 것을 포함해 이번에 찾은 연결 */
  foundCount: number
  /** 의존하는 쪽의 법을 저장하지 않았거나 조를 찾지 못해 잇지 못한 것. 이름과 자리를 적는다 */
  unlinked: string[]
}

/** 저장한 버전 하나의 자리 하나에 있는 글 */
interface TextRow {
  lawId: string
  lawName: string
  kind: LawKind
  officialId: string
  serialNo: string
  path: string
  textId: string
  title: string
}

interface LinkRow {
  fromTextId: string
  toLawId: string
  toPath: string
  type: ProvisionLinkType
}

interface Resolved {
  links: LinkRow[]
  unlinked: string[]
}

const INSERT_SIZE = 1000
// 인용한 법 이름을 법제처에서 함께 찾는 수
const SEARCH_CONCURRENCY = 4

/**
 * 법령의 위임·인용과 자치법규 연계를 법제처에서 받아 provision_link로 저장한다.
 * 연결은 의존하는 쪽의 글에 붙으므로 하위 법령·행정규칙·자치법규의 본문을 먼저 저장해야 한다.
 */
@Injectable()
export class LawLinkCollectorService {
  constructor(
    private readonly lawApiClient: LawApiClient,
    @InjectDataSource() private readonly db: DataSource,
  ) {}

  /**
   * 저장한 법령 하나를 기준으로 연결을 찾는다. 받기를 모두 마친 뒤 한 번에 저장하고 있던 연결은 지우지 않으므로,
   * 조회가 실패하면 앞서 저장한 연결이 그대로 남는다.
   */
  async collect(name: string): Promise<LinkResult> {
    const law = await this.db
      .getRepository(Law)
      .findOneBy({kind: '법령', name, isTracked: true})
    LawNotFoundError.assert(
      law,
      `먼저 본문을 저장해야 하는 법령입니다: ${name}`,
    )
    const articles = await this.lawApiClient.getDelegatingArticles(
      law.officialId,
    )
    const ordinanceLinks = await this.lawApiClient.getOrdinanceLinks(
      law.officialId,
    )
    const {delegations, citations} = toLawLinks(articles, name, WHOLE_LAW_PATH)
    const citedLawIds = await this.findCitedLaws(citations)
    const results = [
      await this.resolveDelegations(law, delegations),
      await this.resolveCitations(law, citations, citedLawIds),
      await this.resolveOrdinances(law, ordinanceLinks),
    ]
    const links = uniqBy(
      results.flatMap((result) => result.links),
      ({fromTextId, toLawId, toPath, type}) =>
        [fromTextId, toLawId, toPath, type].join('|'),
    )
    const savedCount = await this.db.transaction((manager) =>
      this.saveLinks(manager, links),
    )
    const unlinked = results.flatMap((result) => result.unlinked)
    return {savedCount, foundCount: links.length, unlinked: uniq(unlinked)}
  }

  // 하위 법령과 행정규칙. 응답의 일련번호는 지난 버전일 때가 있어 이름과 조 제목으로 저장한 글을 찾는다
  private async resolveDelegations(
    law: Law,
    delegations: DelegationRef[],
  ): Promise<Resolved> {
    const laws = await this.db
      .getRepository(Law)
      .findBy({kind: Not('자치법규'), isTracked: true})
    const names = new Set(
      delegations.flatMap((ref) => ref.names.map(toComparableName)),
    )
    const children = laws.filter((child) =>
      names.has(toComparableName(child.name)),
    )
    const rows = await this.findTexts(children.map(({id}) => id))
    const rowsByPlace = groupBy(
      rows,
      ({lawName, path}) => `${toComparableName(lawName)}|${path}`,
    )
    const resolved: Resolved = {links: [], unlinked: []}
    for (const ref of delegations) {
      const {path, title, toPath} = ref
      const candidates = ref.names
        .flatMap(
          (name) => rowsByPlace[`${toComparableName(name)}|${path}`] ?? [],
        )
        .filter(
          (row) =>
            title === null ||
            toComparableTitle(row.title) === toComparableTitle(title),
        )
      // 이름을 모르는 항목이 두 법의 조와 모두 맞으면 어느 것인지 정하지 않는다
      const isSingleLaw = uniq(candidates.map(({lawId}) => lawId)).length === 1
      if (!isSingleLaw) {
        const child =
          ref.names.length === 1 ? ref.names[0] : '이름이 적히지 않은 하위 법령'
        const place = title === null ? path : `${path}(${title})`
        resolved.unlinked.push(`${child} ${place} ← ${law.name} ${toPath}`)
        continue
      }
      resolved.links.push(
        ...candidates.map(({textId}) => ({
          fromTextId: textId,
          toLawId: law.id,
          toPath,
          type: '위임' as const,
        })),
      )
    }
    return resolved
  }

  // 인용인지 적용을 빼는 예외인지는 응답으로 알 수 없다. 영향이 없다고 확인하지 않은 인용은 예외로 둔다
  private async resolveCitations(
    law: Law,
    citations: CitationRef[],
    citedLawIds: Map<string, string>,
  ): Promise<Resolved> {
    const lawIdsOf = (lawNames: string[]) =>
      uniq(
        lawNames.flatMap(
          (name) => citedLawIds.get(toComparableName(name)) ?? [],
        ),
      )
    const candidateIds = citations.flatMap(({lawNames}) => lawIdsOf(lawNames))
    const rows = await this.findTexts(uniq([law.id, ...candidateIds]))
    const rowsByPlace = groupBy(rows, ({lawId, path}) => `${lawId}|${path}`)
    const pathsByLaw = mapValues(groupBy(rows, 'lawId'), (items) =>
      uniq(items.map(({path}) => path)),
    )
    const texts = await this.findBodies(
      rows.filter(({lawId}) => lawId === law.id).map(({textId}) => textId),
    )
    const isCitedLaw = (lawId: string, {toPath, title}: CitationRef) =>
      // 어느 법에나 있는 제목으로는 정하지 않는다
      !isCommonTitle(title) &&
      (rowsByPlace[`${lawId}|${toPath}`] ?? []).some(
        (row) => toComparableTitle(row.title) === toComparableTitle(title),
      )
    const resolved: Resolved = {links: [], unlinked: []}
    for (const ref of citations) {
      const {fromPath, fromTitle, lawNames, toPath, title, lastPath} = ref
      // 연계 정보가 옛 조문에 맞춰져 있기도 하다. 인용한 글도 조 번호도 지금 조문에 없으면 잇지 않는다
      const quote = toComparableName(ref.line)
      const fromRows = (rowsByPlace[`${law.id}|${fromPath}`] ?? []).filter(
        ({title: rowTitle, textId}) => {
          const isSameArticle =
            !fromTitle ||
            toComparableTitle(rowTitle) === toComparableTitle(fromTitle)
          const body = toComparableName(texts.get(textId)?.body ?? '')
          const isInText =
            body.includes(quote) ||
            (toPath !== WHOLE_LAW_PATH &&
              body.includes(toComparableName(toPath)))
          return isSameArticle && isInText
        },
      )
      const namesInText = uniq(
        fromRows.flatMap(({textId}) => {
          const text = texts.get(textId)
          return (text && lawNameFromText(text, ref, law.name)) ?? []
        }),
      )
      // 글로 정할 수 없고 법이 여럿이면 그 번호의 조 제목이 같은 법을 찾는다
      const names = namesInText.length === 1 ? namesInText : lawNames
      const lawIds = lawIdsOf(names)
      const matched =
        names.length === 1
          ? lawIds
          : lawIds.filter((lawId) => isCitedLaw(lawId, ref))
      const [toLawId] = matched
      const isResolved = matched.length === 1 && fromRows.length > 0
      if (!toLawId || !isResolved) {
        const cited = names.length === 1 ? names[0] : '알 수 없는 법'
        const lastArticle = lastPath ? `~${lastPath}` : ''
        resolved.unlinked.push(
          `${law.name} ${fromPath} → ${cited} ${toPath}${lastArticle}(${title})`,
        )
        continue
      }
      const isOwnLaw = toLawId === law.id
      const toPaths = lastPath
        ? toRangePaths(toPath, lastPath, pathsByLaw[toLawId] ?? [])
        : [toPath]
      for (const path of toPaths) {
        if (isOwnLaw && path === fromPath) continue
        const isOwnAnnex = isOwnLaw && path.startsWith('별표')
        resolved.links.push(
          ...fromRows.map(({textId}) => ({
            fromTextId: textId,
            toLawId,
            toPath: path,
            type: isOwnAnnex ? ('별표' as const) : ('예외' as const),
          })),
        )
      }
    }
    return resolved
  }

  private async findBodies(
    textIds: string[],
  ): Promise<Map<string, Pick<ProvisionText, 'body' | 'items'>>> {
    const texts = await this.db.getRepository(ProvisionText).find({
      select: {id: true, body: true, items: true},
      where: {id: In(uniq(textIds))},
    })
    return new Map(texts.map(({id, body, items}) => [id, {body, items}]))
  }

  // 전국의 조례가 오므로 저장한 조례만 잇는다. 응답은 최신공포본을 가리키는데, 저장한 다른 버전도
  // 같은 번호의 조가 제목까지 같으면 함께 잇는다. 시행 중인 버전이 최신공포본이 아닐 수 있다
  private async resolveOrdinances(
    law: Law,
    items: OrdinanceLink[],
  ): Promise<Resolved> {
    const ordinances = await this.db
      .getRepository(Law)
      .findBy({kind: '자치법규', isTracked: true})
    const rows = await this.findTexts(ordinances.map(({id}) => id))
    const rowsByPlace = groupBy(
      rows,
      ({officialId, path}) => `${officialId}|${path}`,
    )
    const names = new Map(
      ordinances.map(({officialId, name}) => [officialId, name]),
    )
    const resolved: Resolved = {links: [], unlinked: []}
    for (const item of items) {
      const {자치법규ID, 자치법규일련번호, 자치법규조번호, 법령조번호} = item
      const name = names.get(자치법규ID)
      if (!name) continue
      const places = rowsByPlace[`${자치법규ID}|${자치법규조번호}`] ?? []
      const source = places.find(({serialNo}) => serialNo === 자치법규일련번호)
      if (!source) {
        resolved.unlinked.push(`${name} ${자치법규조번호}`)
        continue
      }
      const sourceTitle = toComparableTitle(source.title)
      resolved.links.push(
        ...places
          .filter(({title}) => toComparableTitle(title) === sourceTitle)
          .map(({textId}) => ({
            fromTextId: textId,
            toLawId: law.id,
            toPath: 법령조번호,
            type: '위임' as const,
          })),
      )
    }
    return resolved
  }

  // 인용한 법의 law.id. 아직 저장하지 않은 법은 법령ID를 찾아 이름만 저장한다. 폐지됐거나 이름이 바뀐 법은 빠진다
  private async findCitedLaws(
    citations: CitationRef[],
  ): Promise<Map<string, string>> {
    const laws = this.db.getRepository(Law)
    const saved = await laws.findBy({kind: '법령'})
    const ids = new Map(saved.map(({name, id}) => [toComparableName(name), id]))
    const missing = uniqBy(
      citations.flatMap(({lawNames}) => lawNames),
      toComparableName,
    ).filter((name) => !ids.has(toComparableName(name)))
    for (const names of chunk(missing, SEARCH_CONCURRENCY)) {
      const found = await Promise.all(names.map((name) => this.searchLaw(name)))
      for (const item of found) {
        if (!item) continue
        const {법령ID: officialId, 법령명한글: name} = item
        await laws
          .createQueryBuilder()
          .insert()
          .values({kind: '법령', officialId, name, isTracked: false})
          .orIgnore()
          .execute()
        const {id} = await laws.findOneByOrFail({kind: '법령', officialId})
        ids.set(toComparableName(name), id)
      }
    }
    return ids
  }

  private async searchLaw(name: string): Promise<LawSearchItem | undefined> {
    // 인용한 글은 가운뎃점을 마침표나 다른 점으로 적기도 하지만 법제처의 법 이름은 ㆍ를 쓴다
    const keyword = name.replace(/[·‧・･.]/g, 'ㆍ')
    const {items} = await this.lawApiClient.searchAll(keyword, ['현행'])
    return items.find(
      ({법령명한글}) => toComparableName(법령명한글) === toComparableName(name),
    )
  }

  // 저장한 버전마다의 글. 없어진 조의 글에는 연결을 붙이지 않는다
  private async findTexts(lawIds: string[]): Promise<TextRow[]> {
    if (lawIds.length === 0) return []
    const rows = await this.db.getRepository(LawVersionProvision).find({
      select: {
        id: true,
        textId: true,
        text: {id: true, title: true},
        provision: {id: true, path: true},
        lawVersion: {
          id: true,
          serialNo: true,
          law: {id: true, name: true, kind: true, officialId: true},
        },
      },
      relations: {text: true, provision: true, lawVersion: {law: true}},
      where: {
        provision: {lawId: In(lawIds)},
        text: {contentHash: Not(DELETED_HASH)},
      },
    })
    return rows.map(({textId, text, provision, lawVersion}) => {
      const {serialNo, law} = lawVersion
      const {id: lawId, name: lawName, kind, officialId} = law
      const {path} = provision
      const {title} = text
      return {lawId, lawName, kind, officialId, serialNo, path, textId, title}
    })
  }

  private async saveLinks(
    manager: EntityManager,
    links: LinkRow[],
  ): Promise<number> {
    const places = uniqBy(
      links.map(({toLawId, toPath}) => ({lawId: toLawId, path: toPath})),
      ({lawId, path}) => `${lawId}|${path}`,
    )
    for (const values of chunk(places, INSERT_SIZE)) {
      await manager
        .createQueryBuilder()
        .insert()
        .into(Provision)
        .values(values)
        .orIgnore()
        .execute()
    }
    const provisions = await manager.findBy(Provision, {
      lawId: In(uniq(places.map(({lawId}) => lawId))),
    })
    const provisionIds = new Map(
      provisions.map(({lawId, path, id}) => [`${lawId}|${path}`, id]),
    )
    let savedCount = 0
    for (const values of chunk(links, INSERT_SIZE)) {
      const {raw} = await manager
        .createQueryBuilder()
        .insert()
        .into(ProvisionLink)
        .values(
          values.map(({fromTextId, toLawId, toPath, type}) => ({
            fromTextId,
            toProvisionId: provisionIds.get(`${toLawId}|${toPath}`)!,
            type,
            origin: '법제처' as const,
          })),
        )
        .orIgnore()
        .returning('id')
        .execute()
      // 이미 있던 연결은 돌아오지 않는다
      savedCount += (raw as unknown[]).length
    }
    return savedCount
  }
}
