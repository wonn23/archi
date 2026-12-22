import type {
  HeightRegulationArticle,
  HeightRegulations,
  HeightRegulationsQuery,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {NotFound} from 'fejl'
import {createTtlCache} from '@/common/utils/ttl-cache'
import {LawService} from '@/law/law.service'
import {OrdinanceService} from '@/ordinance/ordinance.service'
import {
  localName,
  type OrdinanceDetailBody,
  pickBuildingOrdinance,
} from '@/regulation-limits/seed/building-ordinances/parse-sunlight-article'
import {VworldService} from '@/vworld/vworld.service'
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
  '지구단위계획·경관지구·고도지구 등 도시관리계획과 개별 고시의 높이 기준, 도시·군계획 조례의 용도지역별 층수 제한은 포함하지 않습니다.'

const nullIfNotFound = (error: unknown): null => {
  if (error instanceof NotFound) return null
  throw error
}

/** 법제처 시행일자(YYYYMMDD)를 YYYY-MM-DD로 바꾼다 */
const toIsoDate = (yyyymmdd: string): string =>
  `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`

/** 조 번호 6자리(조 번호 × 100, 예: 60조 → '006000') */
const toArticleNumber = (articleNo: number): string =>
  String(articleNo * 100).padStart(6, '0')

@Injectable()
export class HeightRegulationsService {
  private readonly cache = createTtlCache<unknown>(CACHE_TTL_MS)

  constructor(
    private readonly vworldService: VworldService,
    private readonly lawService: LawService,
    private readonly ordinanceService: OrdinanceService,
  ) {}

  /** 주소(PNU)를 관할하는 건축 조례와 건축법령에서 층수·높이를 제한하는 조문을 찾아 돌려준다. */
  async getHeightRegulations(
    query: HeightRegulationsQuery,
  ): Promise<HeightRegulations> {
    const {pnu} = query
    const address = await this.findAddress(pnu)
    const notes: string[] = []
    const [laws, found] = await Promise.all([
      this.findLawArticles(notes),
      this.findOrdinanceArticles(address, notes),
    ])
    return {
      pnu,
      address,
      jurisdiction: found?.jurisdiction ?? null,
      ordinance: found?.ordinance ?? null,
      laws,
      ordinanceArticles: found?.articles ?? [],
      notes: [...notes, SCOPE_NOTE, PLAN_NOTE],
    }
  }

  /** 토지특성·토지이용계획의 법정동명. 둘 다 없으면 null */
  private async findAddress(pnu: string): Promise<string | null> {
    const [characteristic, plans] = await Promise.all([
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
      this.vworldService.getLandUsePlans({pnu}).catch(nullIfNotFound),
    ])
    return (
      [characteristic?.ldCodeNm, plans?.[0]?.ldCodeNm]
        .map((name) => name?.trim())
        .find((name) => !!name) ?? null
    )
  }

  private async findLawArticles(
    notes: string[],
  ): Promise<HeightRegulationArticle[]> {
    const groups = await Promise.all(
      LAW_ARTICLES.map(async ({source, name, articles}) => {
        const law = await this.findCurrentLaw(name)
        if (!law) {
          notes.push(`${name} 현행본을 찾지 못했습니다.`)
          return []
        }
        const found = await Promise.all(
          articles.map(async (articleNo) => {
            const detail = await this.cached(
              `law:${law.법령일련번호}:${articleNo}`,
              () =>
                this.lawService.getDetail({
                  lawSerialNo: law.법령일련번호,
                  // 시행일자가 정확히 같아야 본문이 온다
                  effectiveDate: law.시행일자,
                  articleNumber: toArticleNumber(articleNo),
                }),
            )
            return toLawHeightArticle(
              source,
              name,
              lawArticleUnits(detail),
              articleNo,
            )
          }),
        )
        return found.filter((item) => item !== null)
      }),
    )
    return groups.flat()
  }

  /** 법령명이 정확히 같은 현행 법령 하나. 시행예정 버전은 쓰지 않는다. */
  private async findCurrentLaw(name: string) {
    const page = await this.cached(`law-search:${name}`, () =>
      this.lawService.search({
        keyword: name,
        currentPage: 1,
        pageSize: 20,
        statuses: ['현행'],
      }),
    )
    return (page as Awaited<ReturnType<LawService['search']>>).items.find(
      (item) => item.법령명한글 === name,
    )
  }

  private async findOrdinanceArticles(
    address: string | null,
    notes: string[],
  ): Promise<{
    jurisdiction: string
    ordinance: NonNullable<HeightRegulations['ordinance']>
    articles: HeightRegulationArticle[]
  } | null> {
    if (!address) {
      notes.push('대지의 법정동명을 읽지 못해 건축 조례를 찾지 못했습니다.')
      return null
    }
    const reasons: string[] = []
    for (const jurisdiction of ordinanceJurisdictionCandidates(address)) {
      const page = await this.cached(`ordinance-search:${jurisdiction}`, () =>
        this.ordinanceService.search({
          keyword: `${localName(jurisdiction)} 건축`,
          searchScope: 'LAW_NAME',
          status: '현행',
          sort: 'lasc',
          currentPage: 1,
          pageSize: 100,
        }),
      )
      const pick = pickBuildingOrdinance(
        jurisdiction,
        (page as Awaited<ReturnType<OrdinanceService['search']>>).items,
      )
      if (!pick.ok) {
        reasons.push(`${jurisdiction}: ${pick.reason}`)
        continue
      }
      const body = (await this.cached(
        `ordinance:${pick.item.자치법규일련번호}`,
        () =>
          this.ordinanceService.getDetail({
            ordinanceSerialNo: pick.item.자치법규일련번호,
          }),
      )) as unknown as OrdinanceDetailBody
      const {자치법규명, 공포번호, 시행일자} = body.LawService.자치법규기본정보
      const articles = toOrdinanceHeightArticles(
        자치법규명,
        [body.LawService.조문?.조 ?? []].flat(),
      )
      if (pick.note) notes.push(pick.note)
      if (articles.length === 0) {
        notes.push(`${자치법규명}에서 층수·높이 조문을 찾지 못했습니다.`)
      }
      return {
        jurisdiction,
        ordinance: {
          title: 자치법규명,
          effectiveFrom: toIsoDate(시행일자),
          promulgationNo: 공포번호,
        },
        articles,
      }
    }
    notes.push(
      `'${address}'를 관할하는 건축 조례를 찾지 못했습니다. ${reasons.join(' / ')}`,
    )
    return null
  }

  private cached<T>(key: string, load: () => Promise<T>): Promise<T> {
    return this.cache(key, load) as Promise<T>
  }
}
