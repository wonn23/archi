import type {
  ParkingRequirement,
  ParkingRequirementQuery,
  ParkingRequirementRules,
} from '@archi/types'
import {Injectable} from '@nestjs/common'
import {NotFound} from 'fejl'
import {omit, orderBy} from 'lodash'
import {nullIfNotFound} from '@/common/utils/null-if-not-found'
import {seoulToday} from '@/common/utils/seoul-today'
import {toSiteContext} from '@/rule/regulation-limits/utils/site-context'
import {type CurrentRule, RuleQueryService} from '@/rule/rule-query.service'
import {revisionReasons, usesDraftRules} from '@/rule/utils/apply-rule-state'
import {VworldService} from '@/vworld/vworld.service'
import {ORDINANCES_WITHOUT_STANDARD} from './seed/ordinances/without-standard'
import {computeParkingRequirement} from './utils/compute-parking-requirement'
import {toParkingRule} from './utils/to-parking-rule'
import {isUrbanOrPlannedArea} from './utils/urban-area'

@Injectable()
export class ParkingRequirementsService {
  constructor(
    private readonly vworldService: VworldService,
    private readonly ruleQueryService: RuleQueryService,
  ) {}

  /** 브이월드로 대지의 법정동·용도지역을 읽고, 관할 조례(없으면 시행령) 규칙으로 최소 대수를 산출한다. */
  async getParkingRequirement(
    query: ParkingRequirementQuery,
  ): Promise<ParkingRequirement> {
    const {pnu, buildingUse, facilityAreaSqm} = query
    const referenceDate = query.referenceDate ?? seoulToday()
    // 토지이용계획이 없는 필지도 법정동을 알 수 있도록 토지특성·토지대장을 함께 읽는다.
    const [plans, characteristic, register] = await Promise.all([
      this.vworldService.getLandUsePlans({pnu}),
      this.vworldService.getLandCharacteristics({pnu}).catch(nullIfNotFound),
      this.vworldService.getLandRegister({pnu}).catch(nullIfNotFound),
    ])
    NotFound.assert(
      plans.length > 0 || characteristic || register,
      '필지를 찾을 수 없습니다. PNU를 확인해 주세요',
    )
    const {address, zoningDistricts} = toSiteContext(
      pnu,
      plans,
      characteristic,
      register,
      referenceDate,
    )
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '부설주차장',
      pnu,
      referenceDate,
    })
    const requirement = computeParkingRequirement(
      {
        address,
        zoningDistricts,
        inUrbanOrPlannedArea: isUrbanOrPlannedArea(plans, zoningDistricts),
        buildingUse,
        facilityAreaSqm,
        referenceDate,
      },
      rules.map((rule) => toParkingRule(rule, address)),
    )
    return this.withRuleState(requirement, rules)
  }

  /** 오늘 산출에 쓰는 규칙 전체. 별표의 호 순서는 저장한 순서(id)를 따른다. */
  async getParkingRequirementRules(): Promise<ParkingRequirementRules> {
    const rules = await this.ruleQueryService.findCurrentRules({
      type: '부설주차장',
      referenceDate: seoulToday(),
    })
    const rows = rules.map((current) => ({
      ...omit(toParkingRule(current, null), [
        'formula',
        'reviewConditions',
        'managementZones',
      ]),
      promulgationNo: current.promulgationNo,
    }))
    return {
      rules: orderBy(rows, [
        'authorityLevel',
        'jurisdiction',
        ({id}) => Number(id),
      ]),
      uncollected: ORDINANCES_WITHOUT_STANDARD,
    }
  }

  // 최소 대수를 낸 첫째 근거의 조문이 바뀌었으면 대수를 확정하지 않는다
  private withRuleState(
    requirement: ParkingRequirement,
    rules: CurrentRule[],
  ): ParkingRequirement {
    const {evidence, reasons} = requirement
    const used = evidence.flatMap(
      ({ruleId}) => rules.find(({rule}) => rule.id === ruleId) ?? [],
    )
    const changed = revisionReasons(used.slice(0, 1))
    return {
      ...requirement,
      ...(changed.length > 0 && {
        status: '확인필요',
        reasons: [...changed, ...reasons],
      }),
      usesDraftRules: usesDraftRules(used),
    }
  }
}
