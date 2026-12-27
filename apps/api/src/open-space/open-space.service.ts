import type {OpenSpaceReview, OpenSpaceReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {InjectRepository} from '@nestjs/typeorm'
import {In, Repository} from 'typeorm'
import {isInDistrictPlanArea} from '@/common/review/land-use-plans'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {toFlatRule} from '@/legal/rules/utils/flat-rule'
import {
  jurisdictionCandidates,
  NATIONAL_JURISDICTION,
  USABLE_STATUSES,
} from '@/regulation-limits/utils/rules'
import {OpenSpaceRule} from './entities/open-space-rule.entity'
import {reviewOpenSpace, type OpenSpaceInput} from './utils/review-open-space'

@Injectable()
export class OpenSpaceService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    @InjectRepository(OpenSpaceRule)
    private readonly rules: Repository<OpenSpaceRule>,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역·면적을 읽고, 규칙 테이블로 공개공지 설치 대상인지와 최소 면적을 판정한다. */
  async getOpenSpaceReview(
    query: OpenSpaceReviewQuery,
  ): Promise<OpenSpaceReview> {
    const {pnu, buildingUse, grossFloorArea, groundFloors, siteArea} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans, siteAreaSqm} =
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
    return reviewOpenSpace(
      {
        address,
        zones,
        unknownZones,
        inDistrictPlanArea: isInDistrictPlanArea(plans),
        buildingUse,
        grossFloorArea,
        groundFloors: groundFloors ? Number(groundFloors) : null,
        siteArea: this.toSiteArea(siteArea, siteAreaSqm),
        referenceDate,
      },
      rules.map((rule) => toFlatRule(rule)),
    )
  }

  private toSiteArea(
    entered: string | undefined,
    registered: string | null,
  ): OpenSpaceInput['siteArea'] {
    if (entered) return {sqm: entered, from: '입력'}
    return registered ? {sqm: registered, from: '토지대장'} : null
  }
}
