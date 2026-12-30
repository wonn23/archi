import type {SetbackReview, SetbackReviewQuery} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {
  isInDistrictPlanArea,
  isInIndustrialComplex,
} from '@/common/review/land-use-plans'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {reviewEnabled} from '@/rule/review/review-state'
import {type CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {
  applyRuleState,
  isBlocked,
  reviewReasons,
  revisionReasons,
} from '@/rule/utils/apply-rule-state'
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
    const candidates = rules.map((rule) =>
      toSetbackRule(rule, address, quotes(rule)),
    )
    const selected = new Set<(typeof candidates)[number]>()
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
      candidates,
      (rule) => selected.add(rule),
    )
    // 맞는 행이 없다는 결론은 그 경계선의 예외와 적용 조건도 검수가 끝나야 확정할 수 있다.
    const matched = new Set([...selected].map(({boundary}) => boundary))
    const dependencies = rules.filter(({reviewStatus}, index) => {
      const candidate = candidates[index]!
      return (
        !reviewStatus ||
        selected.has(candidate) ||
        !matched.has(candidate.boundary)
      )
    })
    return this.withRuleState(review, dependencies)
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
    // 개별 검수는 대조한 시행본의 유효기간을 앞당기지 않는다.
    if (reviewEnabled()) return rules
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
    const hasPending =
      reviewReasons(ordinances).length > 0 ||
      revisionReasons(ordinances).length > 0
    if (!hasPending) return applied
    return {
      ...applied,
      distances: applied.distances.map((distance) => {
        const related = ordinances.filter(
          ({rule}) => rule.result.metric === `${distance.boundary}거리`,
        )
        const affected =
          reviewReasons(related).length > 0 ||
          revisionReasons(related).length > 0
        return affected
          ? {
              ...distance,
              applicability: '확인필요',
              cases: related.some(isBlocked) ? [] : distance.cases,
            }
          : distance
      }),
    }
  }
}
