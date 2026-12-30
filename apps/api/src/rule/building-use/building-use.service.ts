import type {BuildingUseReviewQuery, ReviewItem} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {maxBy} from 'lodash'
import {In, Like} from 'typeorm'
import {ReviewSiteService} from '@/common/review/review-site.service'
import {seoulToday} from '@/common/utils/seoul-today'
import {type CurrentLaw, LawQueryService} from '@/law/law-query.service'
import {type CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {applyRuleState} from '@/rule/utils/apply-rule-state'
import {regionCodesOf} from '@/rule/utils/region-codes'
import {
  conditionValue,
  jurisdictionOf,
  toRuleSource,
} from '@/rule/utils/rule-source'
import {findUseName} from '@/rule/building-use/constants/use-names'
import {partsOf} from '@/rule/building-use/constants/use-parts'
import {findOrdinanceAnnexes, isPlanOrdinance} from './utils/ordinance-annexes'
import {findOverlays} from './utils/overlays'
import {
  reviewBuildingUse,
  type BuildingUseInput,
  type OrdinanceAnnex,
} from './utils/review-building-use'
import {readZoneAnnexes} from './utils/zone-annexes'

const PLANNING_DECREE = '국토의 계획 및 이용에 관한 법률 시행령'
const BUILDING_DECREE = '건축법 시행령'
const ZONE_ARTICLE = '제71조'

/** 성장관리계획이나 지구단위계획이 수립된 지역 */
const PLAN_AREA = /성장관리계획구역|지구단위계획구역/

const toDecreeText = ({version, sourceUrl}: CurrentLaw) => ({
  title: version.name,
  effectiveFrom: version.effectiveDate,
  sourceUrl,
})

@Injectable()
export class BuildingUseService {
  constructor(
    private readonly reviewSiteService: ReviewSiteService,
    private readonly lawQueryService: LawQueryService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 대지의 용도지역을 읽고, 기준일에 시행 중인 시행령의 별표로 건물 용도가 적합한지 판정한다. */
  async getBuildingUseReview(
    query: BuildingUseReviewQuery,
  ): Promise<ReviewItem> {
    const {pnu, buildingUse, floorArea, groundFloors, siteArea} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    const {address, zones, unknownZones, plans, siteAreaSqm} =
      await this.reviewSiteService.getReviewSite(pnu, referenceDate)
    const zoneNames = zones.map(({name}) => name)
    const decrees = await this.lawQueryService.findCurrentLaws(
      {kind: '법령', name: In([PLANNING_DECREE, BUILDING_DECREE])},
      referenceDate,
    )
    const [planning, building, ordinances, rules] = await Promise.all([
      this.getPlanningDecree(decrees, zoneNames),
      this.getBuildingDecree(decrees),
      this.getOrdinanceAnnexes(pnu, address, zoneNames, referenceDate),
      this.ruleQueryService.findCurrentRules({
        type: '건물용도',
        pnu,
        referenceDate,
      }),
    ])
    const {blocking, notices} = findOverlays(plans, zoneNames)
    const area = siteArea ?? siteAreaSqm
    const review = reviewBuildingUse({
      buildingUse,
      zones,
      unknownZones,
      overlays: blocking,
      overlayNotices: notices,
      referenceDate,
      areaSqm: floorArea ? Number(floorArea) : null,
      siteAreaSqm: area ? Number(area) : null,
      floors: groundFloors ? Number(groundFloors) : null,
      hasPlan: plans.some(
        ({cnflcAt, prposAreaDstrcCodeNm}) =>
          cnflcAt !== '3' && PLAN_AREA.test(prposAreaDstrcCodeNm),
      ),
      planning,
      building,
      ordinances,
    })
    return this.withRuleState(review, zoneNames, rules, buildingUse)
  }

  /**
   * 용도지역마다 별표를 옮긴 규칙이 있고, 그 별표가 규칙을 만들 때와 같을 때만 판정을 그대로 돌려준다.
   * 별표의 다른 목이 바뀌었어도 확정하지 않는다.
   */
  private withRuleState(
    review: ReviewItem,
    zoneNames: string[],
    rules: CurrentRule[],
    buildingUse: string,
  ): ReviewItem {
    const zoneOf = ({rule}: CurrentRule) =>
      conditionValue<string>(rule.conditions.all, '용도지역', '=')
    const parts = findUseName(buildingUse)?.flatMap(({codes}) =>
      codes.flatMap(partsOf),
    )
    const used = rules.filter((current) => {
      const {rule, reviewStatus} = current
      const inZone = zoneNames.includes(zoneOf(current) ?? '')
      if (!inZone || !parts || !reviewStatus) return inZone
      const codes = conditionValue<string[]>(
        rule.conditions.all,
        '용도분류',
        'in',
      )
      const excluded =
        conditionValue<string[]>(rule.conditions.all, '용도분류', 'notIn') ?? []
      return parts.some(
        (part) =>
          (!codes ||
            codes.includes('*') ||
            codes.flatMap(partsOf).includes(part)) &&
          !excluded.flatMap(partsOf).includes(part),
      )
    })
    const missing = zoneNames.filter(
      (name) => !used.some((rule) => zoneOf(rule) === name),
    )
    const first =
      used.find(({reviewStatus}) => reviewStatus && reviewStatus !== '확인') ??
      used[0]
    const applied = applyRuleState(review, used)
    const status = first && toRuleSource(first, null).verificationStatus
    const item = {
      ...applied,
      legalBasis: applied.legalBasis.map((source) =>
        status && source.authorityLevel === '시행령'
          ? {...source, verificationStatus: status}
          : source,
      ),
    }
    if (missing.length === 0) return item
    return {
      ...item,
      applicability: '확인필요',
      headline: null,
      conclusions: [],
      judgments: [],
      reasons: [
        `${missing.join(', ')}의 건축제한 별표를 옮긴 규칙 가운데 쓸 수 있는 것이 없어 판정하지 못했습니다.`,
        ...item.reasons,
      ],
    }
  }

  private async getPlanningDecree(
    decrees: CurrentLaw[],
    zones: string[],
  ): Promise<BuildingUseInput['planning']> {
    const decree = decrees.find(({law}) => law.name === PLANNING_DECREE)
    if (!decree) return null
    const {id} = decree.version
    const [article] = await this.lawQueryService.findProvisions(id, [
      ZONE_ARTICLE,
    ])
    const refs = readZoneAnnexes(
      (article?.items ?? []).map(({path, text}) => ({
        path: `${ZONE_ARTICLE}${path}`,
        text,
      })),
    ).filter(({zone}) => zones.includes(zone))
    const annexes = await this.lawQueryService.findProvisions(
      id,
      refs.map(({annexPath}) => annexPath),
    )
    const textByPath = new Map(annexes.map(({path, body}) => [path, body]))
    return {
      ...toDecreeText(decree),
      annexes: refs.map((ref) => ({
        ...ref,
        text: textByPath.get(ref.annexPath) ?? '',
      })),
    }
  }

  private async getBuildingDecree(
    decrees: CurrentLaw[],
  ): Promise<BuildingUseInput['building']> {
    const decree = decrees.find(({law}) => law.name === BUILDING_DECREE)
    if (!decree) return null
    const [annex] = await this.lawQueryService.findProvisions(
      decree.version.id,
      ['별표 1'],
    )
    return annex ? {...toDecreeText(decree), text: annex.body} : null
  }

  /** 가장 좁은 관할의 도시·군계획 조례에서 그 용도지역의 별표를 찾는다. */
  private async getOrdinanceAnnexes(
    pnu: string,
    address: string | null,
    zones: string[],
    referenceDate: string,
  ): Promise<OrdinanceAnnex[]> {
    if (!address) return []
    const regionCodes = regionCodesOf(pnu).filter((code) => code !== '')
    const laws = await this.lawQueryService.findCurrentLaws(
      {
        kind: '자치법규',
        regionCode: In(regionCodes),
        name: Like('%계획%조례%'),
      },
      referenceDate,
    )
    const current = maxBy(
      laws.filter(({version}) => isPlanOrdinance(version.name)),
      ({law}) => law.regionCode.length,
    )
    if (!current) return []
    const {law, version} = current
    return findOrdinanceAnnexes(
      current,
      await this.lawQueryService.findProvisions(version.id),
      zones,
      jurisdictionOf(law.regionCode, address),
    )
  }
}
