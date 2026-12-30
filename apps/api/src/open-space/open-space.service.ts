import type {OpenSpaceReview, OpenSpaceReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {isInDistrictPlanArea} from '@/common/review/land-use-plans'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {classifyUse} from '@/common/utils/building-uses'
import {groupBy} from 'lodash'
import {RuleQueryService} from '@/rule/rule-query.service'
import {applyRuleState, isBlocked} from '@/rule/utils/apply-rule-state'
import {rulesInBasis} from '@/rule/utils/rules-in-basis'
import {reviewOpenSpace, type OpenSpaceInput} from './utils/review-open-space'
import {matchUse} from './utils/match-use'
import {toOpenSpaceRules} from './utils/to-open-space-rules'

@Injectable()
export class OpenSpaceService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역·면적을 읽고, 규칙으로 공개공지 설치 대상인지와 최소 면적을 판정한다. */
  async getOpenSpaceReview(
    query: OpenSpaceReviewQuery,
  ): Promise<OpenSpaceReview> {
    const {pnu, buildingUse, grossFloorArea, groundFloors, siteArea} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans, siteAreaSqm} =
      await this.reviewSiteService.getReviewSite(pnu, referenceDate)
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '공개공지',
      pnu,
      referenceDate,
    })
    const path = classifyUse(buildingUse, grossFloorArea)
    const floors = groundFloors ? Number(groundFloors) : null
    const groups = groupBy(rules, ({ruleSetId, path}) => `${ruleSetId}|${path}`)
    const dependencies = Object.values(groups).flatMap((group) => {
      if (!path || !group[0]?.reviewStatus) return group
      const relevant = group.filter((row) => {
        const [entry] = toOpenSpaceRules([row], address)
        const common = !entry?.targets.length
        return common || matchUse(path, [entry], floors).kind !== '대상아님'
      })
      // 용도가 하나도 맞지 않을 때도 조례 공통 비율과 대상 없음의 근거가 필요하다.
      return relevant.length ? relevant : group
    })
    const review = reviewOpenSpace(
      {
        address,
        zones,
        unknownZones,
        inDistrictPlanArea: isInDistrictPlanArea(plans),
        buildingUse,
        grossFloorArea,
        groundFloors: floors,
        siteArea: this.toSiteArea(siteArea, siteAreaSqm),
        referenceDate,
      },
      toOpenSpaceRules(dependencies, address),
    )
    const used = rulesInBasis(review, dependencies)
    const applied = applyRuleState(review, used)
    return used.some(isBlocked) ? {...applied, minimumAreas: []} : applied
  }

  private toSiteArea(
    entered: string | undefined,
    registered: string | null,
  ): OpenSpaceInput['siteArea'] {
    if (entered) return {sqm: entered, from: '입력'}
    return registered ? {sqm: registered, from: '토지대장'} : null
  }
}
