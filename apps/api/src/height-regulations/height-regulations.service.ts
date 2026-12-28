import type {
  HeightArticleSource,
  HeightRegulationArticle,
  HeightRegulationClause,
  HeightRegulations,
  HeightRegulationsQuery,
} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {BaseError} from 'fejl'
import {isEmpty, omit, pick, sortBy, uniqBy} from 'lodash'
import {In, Not, Repository} from 'typeorm'
import {isAbolished} from '@/common/constants/revision-types'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday, toSeoulDate} from '@/common/utils/seoul-today'
import {createTtlCache} from '@/common/utils/ttl-cache'
import {LawApiClient} from '@/law-open-api/law-api.client'
import {versionInForce} from '@/legal/document/utils/provision-revision'
import {OrdinanceApiClient} from '@/law-open-api/ordinance-api.client'
import {
  type OrdinanceSearchItem,
  type OrdinanceVersion,
  toOrdinanceVersion,
} from '@/law-open-api/utils/ordinance'
import {toFlatClause} from '@/regulation-limits/utils/flat-clause'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {
  localName,
  type OrdinanceDetailBody,
  pickBuildingOrdinance,
} from '@/regulation-limits/seed/building-ordinances/parse-sunlight-article'
import {jurisdictionCandidates} from '@/regulation-limits/utils/rules'
import {toSiteContext} from '@/regulation-limits/utils/site-context'
import {VworldService} from '@/vworld/vworld.service'
import {HeightRegulationSnapshot} from './entities/height-regulation-snapshot.entity'
import {
  type ClauseSite,
  selectCollectedClauses,
} from './utils/collected-clauses'
import {
  lawArticleUnits,
  ordinanceJurisdictionCandidates,
  toLawHeightArticle,
  toOrdinanceHeightArticles,
} from './utils/height-articles'

/** 층수·높이를 정한 상위 법령 조문. 조 번호는 법제처 조문번호(조) 기준이다. */
const LAW_ARTICLES = [
  {source: 'LAW', name: '건축법', articles: [60, 61]},
  {source: 'DECREE', name: '건축법 시행령', articles: [82, 86]},
] as const

/** 법령·조례 원문은 자주 바뀌지 않아 한 시간 동안 다시 받지 않는다. */
const CACHE_TTL_MS = 60 * 60 * 1000

const SCOPE_NOTE =
  '조 제목의 낱말과 본문의 높이 제한 조문(건축법 제60조·제61조, 시행령 제82조·제86조) 인용으로 찾은 조문입니다. 제목에 낱말이 없고 인용도 없는 조문은 빠졌을 수 있습니다.'
const PLAN_NOTE =
  '지구단위계획·고도지구 등 도시관리계획과 개별 고시로 정한 높이는 포함하지 않습니다. 모아 둔 조례에서는 맞벽건축·전통시장 정비사업처럼 건축 방식에 따라 달라지는 조문과, 별표에서 용도별로 더 낮게 정한 층수를 뺐습니다.'

/** 법제처가 시행일을 모르는 옛 버전에 적는 시행일자 */
const UNKNOWN_EFFECTIVE_DATE = '9999-12-31'

/** 법제처 시행일자(YYYYMMDD)를 YYYY-MM-DD로 바꾼다 */
const toIsoDate = (yyyymmdd: string): string =>
  `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`

/** 조 번호 6자리(조 번호 × 100, 예: 60조 → '006000') */
const toArticleNumber = (articleNo: number): string =>
  String(articleNo * 100).padStart(6, '0')

/** 안내에 쓰는 다른 버전(개정본 또는 폐지) */
type OtherVersion = Pick<
  OrdinanceVersion,
  'effectiveDate' | 'promulgationNo' | 'revisionType'
>

/** 한 번에 받아 저장하는 건축 조례 조회 결과 */
interface OrdinanceResult {
  jurisdiction: string
  ordinance: NonNullable<HeightRegulations['ordinance']>
  articles: HeightRegulationArticle[]
  note: string | null
  /** 공포됐지만 아직 시행되지 않은 버전. 시행일이 빠른 것부터. 예전에 저장한 값에는 없다 */
  upcoming?: OtherVersion[]
  /** 시행 중인 버전보다 나중에 공포됐지만 먼저 시행된 최신공포본 */
  overtaken?: OtherVersion | null
}

/** 건축 조례를 찾은 결과. 찾지 못하면 found가 null이고 지자체마다 이유를 적는다. */
interface OrdinanceSearch {
  found: OrdinanceResult | null
  reasons: string[]
}

/** 조회한 값과, 저장해 둔 값을 쓴 경우 그 값을 받은 날짜 */
interface Loaded<T> {
  value: T
  storedAt: string | null
}

/** 이번 요청에서 받지 못한 것 */
interface Failure {
  message: string
  error: InstanceType<typeof BaseError>
}

interface LiveOrStoredParams<T> {
  cacheKey: string
  snapshotKey: string
  /** 받지 못했을 때 안내에 쓰는 이름 */
  label: string
  load: () => Promise<T>
  isFound: (value: T) => boolean
  /** 저장해 둔 값을 지금 보여 줘도 되는지. 없으면 늘 보여 준다 */
  isUsable?: (stored: T) => boolean
  failures: Failure[]
}

/** 건축 조례를 저장하는 키. 자치구는 자체 건축 조례가 없어 특별시·광역시 이름으로 함께 쓴다. */
const ordinanceSnapshotKey = (address: string): string => {
  const [narrowest, province = narrowest] =
    ordinanceJurisdictionCandidates(address)
  return `ordinance:${narrowest.endsWith('구') ? province : narrowest}`
}

/** 저장해 둔 건축 조례가 기준일에도 시행 중인 버전인지. 시행 전이거나, 그 뒤 개정본이 시행됐거나 폐지됐으면 아니다 */
const isStillInForce = (
  {found}: OrdinanceSearch,
  referenceDate: string,
): boolean =>
  found !== null &&
  found.ordinance.effectiveFrom <= referenceDate &&
  !found.upcoming?.some(({effectiveDate}) => effectiveDate <= referenceDate)

const upcomingNote = (title: string, version: OtherVersion): string => {
  const {effectiveDate, promulgationNo, revisionType} = version
  return isAbolished(revisionType)
    ? `${title}: ${effectiveDate}에 폐지될 예정입니다(공포 ${promulgationNo}). 그날부터 대신 적용할 규정을 확인해야 합니다.`
    : `${title}: ${effectiveDate} 시행 예정인 개정본이 있습니다(공포 ${promulgationNo}). 그날부터 층수·높이 조문이 달라질 수 있습니다.`
}

// 김천시 건축 조례 제1673호(2025-11-13 공포, 2026-01-01 시행)와 제1692호(2025-12-26 공포·시행)처럼 순서가 엇갈리면
// 어느 한 버전의 글에 다른 버전의 개정이 빠져 있을 수 있다
const overtakenNote = (title: string, version: OtherVersion): string => {
  const {effectiveDate, promulgationNo} = version
  return `${title}: 보여 주는 시행본보다 나중에 공포된 개정본(공포 ${promulgationNo}, ${effectiveDate} 시행)이 먼저 시행됐습니다. 그 개정 내용이 빠져 있을 수 있어 원문을 확인해야 합니다.`
}

const withStoredAt = (
  articles: HeightRegulationArticle[],
  storedAt: string | null,
): HeightRegulationArticle[] =>
  articles.map((article) => ({...article, storedAt}))

@Injectable()
export class HeightRegulationsService {
  private readonly logger = new Logger(HeightRegulationsService.name)
  private readonly cache = createTtlCache<unknown>(CACHE_TTL_MS)

  constructor(
    private readonly vworldService: VworldService,
    private readonly lawApiClient: LawApiClient,
    private readonly ordinanceApiClient: OrdinanceApiClient,
    @InjectRepository(HeightRegulationSnapshot)
    private readonly snapshots: Repository<HeightRegulationSnapshot>,
    @InjectRepository(BuildingOrdinanceClause)
    private readonly clauses: Repository<BuildingOrdinanceClause>,
  ) {}

  /**
   * 주소(PNU)를 관할하는 건축 조례와 건축법령에서 층수·높이를 제한하는 조문을 찾고, 모아 둔 조례 조문을 더해 돌려준다.
   * 일부를 받지 못하면 저장해 둔 조문으로 채우거나 빼고 failures에 적는다. 하나도 얻지 못했을 때만 오류로 응답한다.
   */
  async getHeightRegulations(
    query: HeightRegulationsQuery,
  ): Promise<HeightRegulations> {
    const {pnu} = query
    const failures: Failure[] = []
    const notes: string[] = []
    const site = await this.findSite(pnu, failures)
    const {address} = site
    const [laws, found] = await Promise.all([
      this.findLawArticles(notes, failures),
      this.findOrdinance(address, notes, failures),
    ])
    const ordinanceArticles = found?.articles ?? []
    const ordinanceReviewNote = found?.overtaken
      ? overtakenNote(found.ordinance.title, found.overtaken)
      : undefined
    // 기존 클라이언트도 원문 대조 안내를 받도록 notes에 남긴다.
    if (ordinanceReviewNote) notes.push(ordinanceReviewNote)
    if (found && ordinanceArticles.length === 0) {
      notes.push(
        `${found.ordinance.title}에서 층수·높이 조문을 찾지 못했습니다.`,
      )
    }
    const collectedClauses = address
      ? await this.findCollectedClauses({...site, address}, ordinanceArticles)
      : []
    const isNothingFound =
      isEmpty(laws) && isEmpty(ordinanceArticles) && isEmpty(collectedClauses)
    if (isNothingFound && failures.length > 0) throw failures[0].error
    return {
      pnu,
      address,
      jurisdiction: found?.jurisdiction ?? null,
      ordinance: found?.ordinance ?? null,
      laws,
      ordinanceArticles,
      collectedClauses,
      failures: failures.map(({message}) => message),
      ordinanceReviewNote,
      notes: [...notes, SCOPE_NOTE, PLAN_NOTE],
    }
  }

  /** 토지특성·토지이용계획에서 읽은 법정동명과 용도지역·지구. 한쪽을 받지 못하면 받은 쪽만 쓴다. */
  private async findSite(
    pnu: string,
    failures: Failure[],
  ): Promise<Omit<ClauseSite, 'address'> & {address: string | null}> {
    const orNull = (message: string) => (error: unknown) =>
      this.recordFailure(failures, message, error)
    const [characteristic, plans] = await Promise.all([
      this.vworldService
        .getLandCharacteristics({pnu})
        .catch(nullIfNotFound)
        .catch(orNull('토지특성을 브이월드에서 받지 못했습니다.')),
      this.vworldService
        .getLandUsePlans({pnu})
        .catch(nullIfNotFound)
        .catch(
          orNull(
            '토지이용계획을 브이월드에서 받지 못해 용도지역·지구에 맞는 조례가 빠졌을 수 있습니다.',
          ),
        ),
    ])
    const referenceDate = seoulToday()
    const {address, zoningDistricts} = toSiteContext(
      pnu,
      plans ?? [],
      characteristic,
      null,
      referenceDate,
    )
    return {
      address,
      zones: zoningDistricts,
      // 접합(3)은 대지 밖에서 맞닿은 계획이다
      planNames: (plans ?? [])
        .filter(({cnflcAt}) => cnflcAt !== '3')
        .map(({prposAreaDstrcCodeNm}) => prposAreaDstrcCodeNm),
      referenceDate,
    }
  }

  private async findLawArticles(
    notes: string[],
    failures: Failure[],
  ): Promise<HeightRegulationArticle[]> {
    const found = await Promise.all(
      LAW_ARTICLES.flatMap(({source, name, articles}) =>
        articles.map(async (articleNo) => {
          const label = `${name} 제${articleNo}조`
          const snapshotKey = `law:${name}:${articleNo}`
          const loaded = await this.liveOrStored({
            cacheKey: snapshotKey,
            snapshotKey,
            label,
            load: () => this.loadLawArticle(source, name, articleNo),
            isFound: (article) => article !== null,
            failures,
          })
          if (!loaded) return []
          const {value, storedAt} = loaded
          if (!value) notes.push(`${label}를 현행본에서 찾지 못했습니다.`)
          return value ? withStoredAt([value], storedAt) : []
        }),
      ),
    )
    return found.flat()
  }

  private async loadLawArticle(
    source: Exclude<HeightArticleSource, 'ORDINANCE'>,
    name: string,
    articleNo: number,
  ): Promise<HeightRegulationArticle | null> {
    const law = await this.findCurrentLaw(name)
    if (!law) return null
    const {법령일련번호: lawSerialNo, 시행일자: effectiveDate} = law
    const detail = await this.lawApiClient.getDetail({
      lawSerialNo,
      // 시행일자가 정확히 같아야 본문이 온다
      effectiveDate,
      articleNumber: toArticleNumber(articleNo),
    })
    return toLawHeightArticle(source, name, lawArticleUnits(detail), articleNo)
  }

  /** 법령명이 정확히 같은 현행 법령 하나. 시행예정 버전은 쓰지 않는다. */
  private async findCurrentLaw(name: string) {
    const {items} = await this.cached(`law-search:${name}`, () =>
      this.lawApiClient.search({
        keyword: name,
        currentPage: 1,
        pageSize: 20,
        statuses: ['현행'],
      }),
    )
    return items.find((item) => item.법령명한글 === name)
  }

  private async findOrdinance(
    address: string | null,
    notes: string[],
    failures: Failure[],
  ): Promise<OrdinanceResult | null> {
    if (!address) {
      notes.push('대지의 법정동명을 읽지 못해 건축 조례를 찾지 못했습니다.')
      return null
    }
    const referenceDate = seoulToday()
    const loaded = await this.liveOrStored({
      // 찾지 못한 이유에 자치구 이름이 들어가므로 메모리에는 자치구마다 따로 둔다. 날이 바뀌면 시행 중인 버전이 달라질 수 있다
      cacheKey: `ordinance:${ordinanceJurisdictionCandidates(address)[0]}:${referenceDate}`,
      snapshotKey: ordinanceSnapshotKey(address),
      label: '건축 조례',
      load: () => this.loadOrdinance(address, referenceDate),
      isFound: ({found}) => found !== null,
      isUsable: (stored) => isStillInForce(stored, referenceDate),
      failures,
    })
    if (!loaded) return null
    const {value, storedAt} = loaded
    const {found, reasons} = value
    if (!found) {
      notes.push(
        `'${address}'를 관할하는 건축 조례를 찾지 못했습니다. ${reasons.join(' / ')}`,
      )
      return null
    }
    const {ordinance, articles, note, upcoming = []} = found
    if (note) notes.push(note)
    notes.push(
      ...upcoming.map((version) => upcomingNote(ordinance.title, version)),
    )
    return {...found, articles: withStoredAt(articles, storedAt)}
  }

  /**
   * 건축 조례의 버전 가운데 기준일에 시행 중인 것과 그 뒤에 시행될 것.
   * 최신공포본이 이미 시행됐으면 그보다 시행일이 늦은 버전만 더 확인하고, 시행 전이면 모든 버전에서 찾는다.
   */
  private async selectVersions(
    item: OrdinanceSearchItem,
    referenceDate: string,
  ): Promise<{
    inForce: OrdinanceVersion | null
    upcoming: OtherVersion[]
    overtaken: OtherVersion | null
  }> {
    const {자치법규명, 자치법규ID, 시행일자} = item
    const latest = toOrdinanceVersion(item)
    const found = await this.ordinanceApiClient.findVersions(
      자치법규명,
      자치법규ID,
      '전체버전',
      latest.effectiveDate <= referenceDate
        ? {effectiveFrom: 시행일자, effectiveTo: '99991231'}
        : {},
    )
    const versions = uniqBy([latest, ...found], 'serialNo')
    const inForce = versionInForce(versions, referenceDate)
    const toOther = (version: OrdinanceVersion): OtherVersion =>
      pick(version, ['effectiveDate', 'promulgationNo', 'revisionType'])
    const isOvertaken =
      inForce !== null &&
      latest.effectiveDate <= referenceDate &&
      latest.promulgationDate > inForce.promulgationDate
    return {
      inForce,
      upcoming: sortBy(
        versions.filter(
          ({effectiveDate}) =>
            effectiveDate > referenceDate &&
            effectiveDate !== UNKNOWN_EFFECTIVE_DATE,
        ),
        'effectiveDate',
      ).map(toOther),
      overtaken: isOvertaken ? toOther(latest) : null,
    }
  }

  private async loadOrdinance(
    address: string,
    referenceDate: string,
  ): Promise<OrdinanceSearch> {
    const reasons: string[] = []
    for (const jurisdiction of ordinanceJurisdictionCandidates(address)) {
      const {items} = await this.cached(
        `ordinance-search:${jurisdiction}`,
        () =>
          this.ordinanceApiClient.search({
            keyword: `${localName(jurisdiction)} 건축`,
            searchScope: 'LAW_NAME',
            versionScope: '최신공포본',
            sort: 'lasc',
            currentPage: 1,
            pageSize: 100,
          }),
      )
      const picked = pickBuildingOrdinance(jurisdiction, items)
      if (!picked.ok) {
        reasons.push(`${jurisdiction}: ${picked.reason}`)
        continue
      }
      const {inForce, upcoming, overtaken} = await this.selectVersions(
        picked.item,
        referenceDate,
      )
      if (!inForce) {
        // 이 지자체의 조례가 있으므로 시·도 조례를 대신 보여 주지 않는다
        reasons.push(
          `${jurisdiction}: ${picked.item.자치법규명}의 ${referenceDate}에 시행 중인 버전을 찾지 못해 직접 확인해야 합니다`,
        )
        break
      }
      const body = (await this.ordinanceApiClient.getDetail({
        ordinanceSerialNo: inForce.serialNo,
      })) as unknown as OrdinanceDetailBody
      const {자치법규명, 공포번호, 시행일자} = body.LawService.자치법규기본정보
      const found = {
        jurisdiction,
        ordinance: {
          title: 자치법규명,
          effectiveFrom: toIsoDate(시행일자),
          promulgationNo: 공포번호,
        },
        articles: toOrdinanceHeightArticles(
          자치법규명,
          [body.LawService.조문?.조 ?? []].flat(),
        ),
        note: picked.note,
        upcoming,
        overtaken,
      }
      return {found, reasons}
    }
    return {found: null, reasons}
  }

  /** 모아 둔 조례 조문 가운데 대지에 맞는 것. 법제처에서 받은 건축 조례에 이미 있는 조는 뺀다. */
  private async findCollectedClauses(
    site: ClauseSite,
    ordinanceArticles: HeightRegulationArticle[],
  ): Promise<HeightRegulationClause[]> {
    const clauses = await this.clauses.find({
      relations: {rule: true},
      where: {
        rule: {
          jurisdiction: In(jurisdictionCandidates(site.address)),
          verificationStatus: Not('폐기'),
        },
      },
      order: {ruleId: 'ASC'},
    })
    return selectCollectedClauses(
      clauses.map(toFlatClause),
      site,
      ordinanceArticles,
    )
  }

  /**
   * 법제처에서 받아 저장하고, 받지 못하면 전에 저장해 둔 값을 받은 날짜와 함께 돌려준다. 저장해 둔 값도 없으면 null.
   * 받은 값은 한 시간 동안 다시 받지 않는다. 찾는 조문이 없다는 결과(isFound가 거짓)는 저장하지 않는다.
   */
  private async liveOrStored<T>(
    params: LiveOrStoredParams<T>,
  ): Promise<Loaded<T> | null> {
    const {cacheKey, snapshotKey, label, load, isFound, failures} = params
    const {isUsable = () => true} = params
    return this.cached(`live:${cacheKey}`, async () => {
      const value = await load()
      if (isFound(value)) await this.saveSnapshot(snapshotKey, value)
      return value
    })
      .then((value) => ({value, storedAt: null}))
      .catch(async (error) => {
        const stored = await this.snapshots.findOneBy({snapshotKey})
        if (stored && !isUsable(stored.payload as T)) {
          const message = `${label}: 법제처에서 지금 받지 못했고, 저장해 둔 조문은 오늘 시행 중인 버전이 아니라 보여 주지 않습니다. 직접 확인해야 합니다.`
          return this.recordFailure(failures, message, error)
        }
        const storedAt = stored ? toSeoulDate(stored.fetchedAt) : null
        const message = storedAt
          ? `${label}: 법제처에서 지금 받지 못해 ${storedAt}에 받은 조문을 보여 줍니다.`
          : `${label}: 법제처에서 받지 못했고 저장해 둔 조문도 없습니다.`
        this.recordFailure(failures, message, error)
        return stored ? {value: stored.payload as T, storedAt} : null
      })
  }

  /** 저장하지 못해도 받은 조문은 보여 줄 수 있으므로 기록만 남긴다. */
  private async saveSnapshot(
    snapshotKey: string,
    payload: unknown,
  ): Promise<void> {
    await this.snapshots
      .upsert(
        // upsert는 jsonb 컬럼의 unknown 타입을 받지 않아 객체로 넘긴다
        {snapshotKey, payload: payload as object, fetchedAt: new Date()},
        ['snapshotKey'],
      )
      .catch((error) => {
        this.logger.warn(
          `조문을 저장하지 못했습니다(${snapshotKey}) ${String(error)}`,
        )
      })
  }

  /** 외부 API 오류만 받아 기록하고 null을 돌려준다. 그 밖의 오류는 코드 문제라 그대로 던진다. */
  private recordFailure(
    failures: Failure[],
    message: string,
    error: unknown,
  ): null {
    if (!(error instanceof BaseError)) throw error
    const attrs = omit({...error}, ['name', 'statusCode'])
    this.logger.warn(`${message} ${error.message} ${JSON.stringify(attrs)}`)
    failures.push({message, error})
    return null
  }

  private cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    return this.cache(key, load) as Promise<T>
  }
}
