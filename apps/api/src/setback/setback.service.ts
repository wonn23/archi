import type {SetbackReview, SetbackReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, Repository} from 'typeorm'
import {
  isInDistrictPlanArea,
  isInIndustrialComplex,
} from '@/common/review/land-use-plans'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {toFlatRule} from '@/legal/rules/utils/flat-rule'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  USABLE_STATUSES,
} from '@/regulation-limits/utils/rules'
import {SetbackRule} from './entities/setback-rule.entity'
import {reviewSetback} from './utils/review-setback'

@Injectable()
export class SetbackService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    @InjectRepository(SetbackRule)
    private readonly rules: Repository<SetbackRule>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 규칙 테이블로 건축선과 인접 대지경계선에서 띄어야 할 거리를 판정한다. */
  async getSetbackReview(query: SetbackReviewQuery): Promise<SetbackReview> {
    const {pnu, buildingUse, grossFloorArea, groundFloors} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans} =
      await this.reviewSiteService.getReviewSite(pnu, referenceDate)
    const rules = await this.rules.find({
      relations: {rule: true},
      where: {
        rule: {
          jurisdiction: In([
            NATIONAL_JURISDICTION,
            ...(address ? jurisdictionCandidates(address) : []),
          ]),
          verificationStatus: In(USABLE_STATUSES),
        },
      },
      order: {ruleId: 'ASC'},
    })
    return reviewSetback(
      {
        address,
        zones,
        unknownZones,
        inDistrictPlanArea: isInDistrictPlanArea(plans),
        inIndustrialComplex: isInIndustrialComplex(plans),
        buildingUse,
        grossFloorArea,
        groundFloors: groundFloors ? Number(groundFloors) : null,
        referenceDate,
      },
      rules.map((rule) => toFlatRule(rule)),
    )
  }
}
