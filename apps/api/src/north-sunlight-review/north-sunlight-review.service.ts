import type {NorthSunlightReview, NorthSunlightReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, Not, Repository} from 'typeorm'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {BuildingOrdinanceClause} from '@/regulation-limits/entities/building-ordinance-clause.entity'
import {toFlatClause} from '@/regulation-limits/utils/flat-clause'
import {jurisdictionCandidates} from '@/regulation-limits/utils/rules'
import {toSiteContext} from '@/regulation-limits/utils/site-context'
import {VworldService} from '@/vworld/vworld.service'
import {reviewNorthSunlight} from './utils/review-north-sunlight'

@Injectable()
export class NorthSunlightReviewService {
  constructor(
    private readonly vworldService: VworldService,
    @InjectRepository(BuildingOrdinanceClause)
    private readonly clauses: Repository<BuildingOrdinanceClause>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 관할 건축조례의 정북 일조 조문으로 설계값을 판정한다. */
  async review(query: NorthSunlightReviewQuery): Promise<NorthSunlightReview> {
    const {pnu, buildingHeightM, northBoundaryDistanceM, floors, buildingUse} =
      query
    const referenceDate = query.referenceDate ?? seoulToday()
    const [plans, characteristic] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      // 토지이용계획에 세분 용도지역이 없는 필지가 있어 토지특성의 용도지역명도 함께 읽는다.
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
    ])
    const site = toSiteContext(pnu, plans, characteristic, null, referenceDate)
    const clauses = site.address
      ? await this.clauses.find({
          relations: {rule: true},
          where: {
            metric: '정북일조이격',
            rule: {
              jurisdiction: In(jurisdictionCandidates(site.address)),
              verificationStatus: Not('폐기'),
            },
          },
          order: {ruleId: 'ASC'},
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
      clauses: clauses.map(toFlatClause),
    })
  }
}
