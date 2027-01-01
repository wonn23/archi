import type {
  BuildingOrdinanceClauseRow,
  HeightRegulationArticle,
  HeightRegulations,
  HeightRegulationsQuery,
} from '@archi/types'
import {Injectable, Logger} from '@nestjs/common'
import {BaseError} from 'fejl'
import {isEmpty, omit, orderBy, partition} from 'lodash'
import {In, Like} from 'typeorm'
import {isAbolished} from '@/common/constants/revision-types'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import type {LawVersion} from '@/law/entities/law-version.entity'
import {type CurrentLaw, LawQueryService} from '@/law/law-query.service'
import {toSiteContext} from '@/rule/regulation-limits/utils/site-context'
import {type CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {
  isBlocked,
  reviewReasons,
  revisionReasons,
  usesDraftRules,
} from '@/rule/utils/apply-rule-state'
import {regionCodesOf} from '@/rule/utils/region-codes'
import {jurisdictionOf} from '@/rule/utils/rule-source'
import {VworldService} from '@/vworld/vworld.service'
import {
  type ClauseSite,
  selectCollectedClauses,
} from './utils/collected-clauses'
import {
  toLawHeightArticle,
  toOrdinanceHeightArticles,
} from './utils/height-articles'
import {toClauseRow} from './utils/to-clause-row'
import {toHeightClause} from './utils/to-height-clause'

/** 층수·높이를 정한 상위 법령 조문 */
const LAW_ARTICLES = [
  {source: 'LAW', name: '건축법', paths: ['제60조', '제61조']},
  {source: 'DECREE', name: '건축법 시행령', paths: ['제82조', '제86조']},
] as const

const STREET_BLOCK_NOTE =
  '가로구역별 최고높이의 숫자는 허가권자가 지정·공고하는 값이라 법령과 조례 조문에 없습니다. 대지가 지정된 가로구역인지와 그 높이는 허가권자에게 확인해야 합니다.'
const SCOPE_NOTE =
  '조 제목의 낱말과 본문의 높이 제한 조문(건축법 제60조·제61조, 시행령 제82조·제86조) 인용으로 찾은 조문입니다. 제목에 낱말이 없고 인용도 없는 조문은 빠졌을 수 있습니다.'
const PLAN_NOTE =
  '지구단위계획·고도지구 등 도시관리계획과 개별 고시로 정한 높이는 포함하지 않습니다. 모아 둔 조례에서는 맞벽건축·전통시장 정비사업처럼 건축 방식에 따라 달라지는 조문과, 별표에서 용도별로 더 낮게 정한 층수를 뺐습니다.'

const SIDO_CODE_LENGTH = 2

/** 이번 요청에서 받지 못한 것 */
interface Failure {
  message: string
  error: InstanceType<typeof BaseError>
}

interface FoundOrdinance {
  current: CurrentLaw
  jurisdiction: string
  articles: HeightRegulationArticle[]
}

type Site = Omit<ClauseSite, 'address'> & {address: string | null}

const upcomingNote = (title: string, version: LawVersion): string => {
  const {effectiveDate, promulgationNo, revisionType} = version
  return isAbolished(revisionType)
    ? `${title}: ${effectiveDate}에 폐지될 예정입니다(공포 ${promulgationNo}). 그날부터 대신 적용할 규정을 확인해야 합니다.`
    : `${title}: ${effectiveDate} 시행 예정인 개정본이 있습니다(공포 ${promulgationNo}). 그날부터 층수·높이 조문이 달라질 수 있습니다.`
}

// 김천시 건축 조례 제1673호(2025-11-13 공포, 2026-01-01 시행)와 제1692호(2025-12-26 공포·시행)처럼 순서가 엇갈리면
// 어느 한 버전의 글에 다른 버전의 개정이 빠져 있을 수 있다
const overtakenNote = (title: string, version: LawVersion): string => {
  const {effectiveDate, promulgationNo} = version
  return `${title}: 보여 주는 시행본보다 나중에 공포된 개정본(공포 ${promulgationNo}, ${effectiveDate} 시행)이 먼저 시행됐습니다. 그 개정 내용이 빠져 있을 수 있어 원문을 확인해야 합니다.`
}

@Injectable()
export class HeightRegulationsService {
  private readonly logger = new Logger(HeightRegulationsService.name)

  constructor(
    private readonly vworldService: VworldService,
    private readonly lawQueryService: LawQueryService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /**
   * 주소(PNU)를 관할하는 건축 조례와 건축법령에서 층수·높이를 제한하는 조문을 찾고, 규칙으로 옮겨 둔 조례 조문을 더해 돌려준다.
   * 브이월드에서 일부를 받지 못하면 failures에 적고, 조문을 하나도 얻지 못했을 때만 오류로 응답한다.
   */
  async getHeightRegulations(
    query: HeightRegulationsQuery,
  ): Promise<HeightRegulations> {
    const {pnu} = query
    const failures: Failure[] = []
    const notes: string[] = []
    const site = await this.findSite(pnu, failures)
    const {address, referenceDate} = site
    const [laws, found, rules] = await Promise.all([
      this.findLawArticles(referenceDate, notes),
      this.findOrdinance(pnu, address, referenceDate, notes),
      address
        ? this.ruleQueryService.findCurrentRules({
            type: '높이제한',
            pnu,
            referenceDate,
          })
        : [],
    ])
    const ordinanceArticles = found?.articles ?? []
    const {collectedClauses, usedRules} = this.selectClauses(
      rules,
      site,
      ordinanceArticles,
      notes,
    )
    const isNothingFound =
      isEmpty(laws) && isEmpty(ordinanceArticles) && isEmpty(collectedClauses)
    if (isNothingFound && failures.length > 0) throw failures[0]!.error
    const {law, version, overtaken} = found?.current ?? {}
    const ordinanceReviewNote =
      version && overtaken ? overtakenNote(version.name, overtaken) : undefined
    // 기존 클라이언트도 원문 대조 안내를 받도록 notes에 남긴다.
    if (ordinanceReviewNote) notes.push(ordinanceReviewNote)
    return {
      pnu,
      address,
      jurisdiction: found?.jurisdiction ?? null,
      ordinance:
        law && version
          ? {
              title: version.name,
              effectiveFrom: version.effectiveDate,
              promulgationNo: version.promulgationNo,
            }
          : null,
      laws,
      ordinanceArticles,
      collectedClauses,
      failures: failures.map(({message}) => message),
      ordinanceReviewNote,
      notes: [...notes, STREET_BLOCK_NOTE, SCOPE_NOTE, PLAN_NOTE],
      usesDraftRules: usesDraftRules(usedRules),
    }
  }

  /** 규칙으로 옮겨 둔 일조·높이 조례 조문 전체. 지자체·조례·제한 항목 순으로 정렬한다. */
  async getBuildingOrdinanceClauses(): Promise<BuildingOrdinanceClauseRow[]> {
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '높이제한',
      referenceDate: seoulToday(),
    })
    return orderBy(rules.filter((rule) => !isBlocked(rule)).map(toClauseRow), [
      'jurisdiction',
      'ordinanceTitle',
      'metric',
    ])
  }

  /** 토지특성·토지이용계획에서 읽은 법정동명과 용도지역·지구. 한쪽을 받지 못하면 받은 쪽만 쓴다. */
  private async findSite(pnu: string, failures: Failure[]): Promise<Site> {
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
    referenceDate: string,
    notes: string[],
  ): Promise<HeightRegulationArticle[]> {
    const current = await this.lawQueryService.findCurrentLaws(
      {kind: '법령', name: In(LAW_ARTICLES.map(({name}) => name))},
      referenceDate,
    )
    const found = await Promise.all(
      LAW_ARTICLES.map(async ({source, name, paths}) => {
        const version = current.find(({law}) => law.name === name)?.version
        const provisions = version
          ? await this.lawQueryService.findProvisions(version.id, paths)
          : []
        return paths.flatMap((path) => {
          const provision = provisions.find((item) => item.path === path)
          const article =
            provision && toLawHeightArticle(source, name, provision)
          if (article) return article
          notes.push(`${name} ${path}를 현행본에서 찾지 못했습니다.`)
          return []
        })
      }),
    )
    return found.flat()
  }

  /** 대지를 관할하는 가장 좁은 지자체의 건축 조례. 자치구는 자체 건축 조례가 없어 특별시·광역시 것을 쓴다. */
  private async findOrdinance(
    pnu: string,
    address: string | null,
    referenceDate: string,
    notes: string[],
  ): Promise<FoundOrdinance | null> {
    if (!address) {
      notes.push('대지의 법정동명을 읽지 못해 건축 조례를 찾지 못했습니다.')
      return null
    }
    const regionCodes = regionCodesOf(pnu).filter((code) => code !== '')
    const candidates = await this.lawQueryService.findCurrentLaws(
      {kind: '자치법규', regionCode: In(regionCodes), name: Like('%건축%조례')},
      referenceDate,
    )
    const [metropolitan, local] = partition(
      candidates.filter(({version}) => /건축\s*조례$/.test(version.name)),
      ({law}) => law.regionCode.length === SIDO_CODE_LENGTH,
    )
    const current = local[0] ?? metropolitan[0]
    if (!current) {
      notes.push(
        `'${address}'를 관할하는 건축 조례 가운데 ${referenceDate}에 시행 중인 것이 저장돼 있지 않습니다. 직접 확인해야 합니다.`,
      )
      return null
    }
    const {law, version, upcoming} = current
    const [province, city = ''] = address.split(/\s+/)
    const isCityOrCounty = /[시군]$/.test(city)
    // 제주시와 서귀포시는 지방자치단체가 아니라서 자체 조례가 없고 도 조례를 쓴다
    const isJeju = province === '제주특별자치도'
    const isOwnMissing = local.length === 0 && isCityOrCounty && !isJeju
    if (isOwnMissing) {
      notes.push(
        `${province} ${city}의 건축 조례가 저장돼 있지 않아 ${version.name}를 보여 줍니다. 어느 조례를 적용하는지 확인해야 합니다.`,
      )
    }
    const articles = toOrdinanceHeightArticles(
      version.name,
      await this.lawQueryService.findProvisions(version.id),
    )
    if (articles.length === 0) {
      notes.push(`${version.name}에서 층수·높이 조문을 찾지 못했습니다.`)
    }
    notes.push(...upcoming.map((item) => upcomingNote(version.name, item)))
    return {
      current,
      jurisdiction: jurisdictionOf(law.regionCode, address),
      articles,
    }
  }

  /** 규칙으로 옮겨 둔 조례 조문 가운데 대지에 맞는 것. 근거 조문이 바뀐 규칙은 옛 글이라 보여 주지 않고 안내만 한다. */
  private selectClauses(
    rules: CurrentRule[],
    site: Site,
    ordinanceArticles: HeightRegulationArticle[],
    notes: string[],
  ): Pick<HeightRegulations, 'collectedClauses'> & {usedRules: CurrentRule[]} {
    const {address} = site
    if (!address) return {collectedClauses: [], usedRules: []}
    const select = (items: CurrentRule[]) =>
      selectCollectedClauses(
        items.map((rule) => toHeightClause(rule, address)),
        {...site, address},
        ordinanceArticles,
      )
    const byId = new Map(rules.map((rule) => [rule.rule.id, rule]))
    const [current, changed] = partition(select(rules), ({id}) => {
      const row = byId.get(id)!
      return row.revision.result === '변경없음' && !isBlocked(row)
    })
    const rulesOf = (clauses: typeof current) =>
      clauses.flatMap(({id}) => byId.get(id) ?? [])
    notes.push(
      ...revisionReasons(rulesOf(changed)),
      ...reviewReasons(rulesOf([...changed, ...current])),
    )
    return {collectedClauses: current, usedRules: rulesOf(current)}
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
}
