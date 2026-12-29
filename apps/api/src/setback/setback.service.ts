import type {SetbackReview, SetbackReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {
  isInDistrictPlanArea,
  isInIndustrialComplex,
} from '@/common/review/land-use-plans'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {type CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {applyRuleState, revisionReasons} from '@/rule/utils/apply-rule-state'
import {joinQuotes, rulesInBasis} from '@/rule/utils/rules-in-basis'
import {ordinanceDate} from './utils/early-ordinances'
import {reviewSetback} from './utils/review-setback'
import {toSetbackRule} from './utils/to-setback-rule'

@Injectable()
export class SetbackService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 규칙으로 건축선과 인접 대지경계선에서 띄어야 할 거리를 판정한다. */
  async getSetbackReview(query: SetbackReviewQuery): Promise<SetbackReview> {
    const {pnu, buildingUse, grossFloorArea, groundFloors} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans} =
      await this.reviewSiteService.getReviewSite(pnu, referenceDate)
    const rules = await this.findRules(pnu, address, referenceDate)
    const quotes = joinQuotes(rules)
    const review = reviewSetback(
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
      rules.map((rule) => toSetbackRule(rule, address, quotes(rule))),
    )
    return this.withRuleState(review, rules)
  }

  // 시행 전부터 쓰기로 한 조례가 있는 지역은 조례만 그 시행일의 버전으로 읽는다
  private async findRules(
    pnu: string,
    address: string | null,
    referenceDate: string,
  ): Promise<CurrentRule[]> {
    const type = '대지안의공지'
    const rules = await this.ruleQueryService.findCurrentRules({
      type,
      pnu,
      referenceDate,
    })
    const earlyDate = ordinanceDate(address, referenceDate)
    if (earlyDate === referenceDate) return rules
    const early = await this.ruleQueryService.findCurrentRules({
      type,
      pnu,
      referenceDate: earlyDate,
    })
    return [
      ...rules.filter(({regionCode}) => regionCode === ''),
      ...early.filter(({regionCode}) => regionCode !== ''),
    ]
  }

  // 의무 거리는 조례만 정한다. 시행령은 조례가 정할 범위라 바뀌어도 거리를 확정하지 못할 까닭이 아니다
  private withRuleState(
    review: SetbackReview,
    rules: CurrentRule[],
  ): SetbackReview {
    const used = rulesInBasis(review, rules)
    const ordinances = used.filter(({regionCode}) => regionCode !== '')
    const applied = applyRuleState(review, ordinances, used)
    if (revisionReasons(ordinances).length === 0) return applied
    return {
      ...applied,
      distances: applied.distances.map((distance) => ({
        ...distance,
        applicability: '확인필요',
      })),
    }
  }
}
