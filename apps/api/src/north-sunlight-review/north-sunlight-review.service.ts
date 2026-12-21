import type {NorthSunlightReview, NorthSunlightReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {NotFound} from 'fejl'
import {In, Not, Repository} from 'typeorm'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {jurisdictionCandidates} from '@/regulation-limits/utils/rules'
import {toSiteContext} from '@/regulation-limits/utils/site-context'
import {VworldService} from '@/vworld/vworld.service'
import {reviewNorthSunlight} from './utils/review-north-sunlight'

/** 오늘 날짜(한국 시간, YYYY-MM-DD) */
const seoulToday = (): string =>
  new Intl.DateTimeFormat('en-CA', {timeZone: 'Asia/Seoul'}).format(new Date())

/** 찾는 기록이 없으면 null. 연결 오류 등 다른 오류는 그대로 던진다. */
const nullIfNotFound = (error: unknown): null => {
  if (error instanceof NotFound) return null
  throw error
}

@Injectable()
export class NorthSunlightReviewService {
  constructor(
    private readonly vworldService: VworldService,
    @InjectRepository(BuildingOrdinanceClause)
    private readonly clauses: Repository<BuildingOrdinanceClause>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 관할 건축조례의 정북 일조 조문으로 설계값을 판정한다. */
  async review(query: NorthSunlightReviewQuery): Promise<NorthSunlightReview> {
    const {pnu, buildingHeightM, northBoundaryDistanceM, floors, buildingUse} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const [plans, characteristic] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      // 토지이용계획에 세분 용도지역이 없는 필지가 있어 토지특성의 용도지역명도 함께 읽는다.
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
    ])
    const site = toSiteContext(pnu, plans, characteristic, null, referenceDate)
    const clauses = site.address
      ? await this.clauses.find({
          where: {
            metric: 'NORTH_SETBACK',
            jurisdiction: In(jurisdictionCandidates(site.address)),
            verificationStatus: Not('REJECTED'),
          },
        })
      : []
    return reviewNorthSunlight({
      address: site.address,
      zoningDistricts: site.zoningDistricts,
      referenceDate,
      buildingHeightM,
      northBoundaryDistanceM,
      floors: floors ?? null,
      buildingUse: buildingUse ?? null,
      clauses: clauses.map((clause) => ({...clause, id: String(clause.id)})),
    })
  }
}
